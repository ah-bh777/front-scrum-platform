

import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  HttpClient,
  HttpErrorResponse
} from '@angular/common/http';

import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import { Observable, Subscription } from 'rxjs';
import Keycloak from 'keycloak-js';

import {
  AppNotification,
  NotificationEventDTO,
  WorkspaceInvitation
} from './notification.model';

interface NotificationReadResponse {
  notificationId: number;
  luA: string | null;
}

export interface MarkAllNotificationsReadResponse {
  updated: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private readonly http = inject(HttpClient);
  private readonly keycloak = inject(Keycloak);

  private readonly apiUrl = 'http://localhost:8080/api';
  private readonly websocketUrl = 'ws://localhost:8080/ws';

  private client: Client | null = null;
  private stompSubscription: StompSubscription | null = null;
  private restSubscription: Subscription | null = null;
  private currentUserId: number | null = null;
  private generation = 0;
  private readAllInProgress = false;

  private readonly notificationState = signal<AppNotification[]>([]);

  readonly notifications = this.notificationState.asReadonly();
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly connected = signal(false);
  readonly markingAllAsRead = signal(false);
  readonly markingAsReadIds = signal<ReadonlySet<number>>(new Set());

  readonly unreadCount = computed(() =>
    this.notifications().filter(
      notification => notification.luA === null
    ).length
  );

  readonly notificationCount = computed(() =>
    this.notifications().length
  );

  connect(userId: number): void {
    if (!Number.isInteger(userId) || userId <= 0) {
      return;
    }

    if (this.currentUserId === userId && this.client?.active) {
      return;
    }

    this.disconnect();

    this.currentUserId = userId;
    const generation = this.generation;

    this.loadNotifications();

    const client = new Client({
      brokerURL: this.websocketUrl,
      reconnectDelay: 5000,
      heartbeatIncoming: 0,
      heartbeatOutgoing: 0,

      beforeConnect: async () => {
        await this.keycloak.updateToken(30);

        const token = this.keycloak.token;

        if (!this.keycloak.authenticated || !token) {
          throw new Error('Session Keycloak invalide.');
        }

        client.connectHeaders = {
          Authorization: `Bearer ${token}`
        };
      }
    });

    this.client = client;

client.onConnect = () => {
  if (generation !== this.generation) {
    return;
  }

  this.connected.set(true);

  this.stompSubscription?.unsubscribe();

  this.stompSubscription = client.subscribe(
    `/topic/notifications/${userId}`,
    (message: IMessage) => {
      if (generation !== this.generation) {
        return;
      }

      try {
        const event = JSON.parse(
          message.body
        ) as NotificationEventDTO;

        const notification: AppNotification = {
          ...event,
          luA: event.luA ?? null,
          invitationId: event.invitationId ?? null,
          actionItemId: event.actionItemId ?? null
        };

        this.addNotification(notification);

      } catch {
        this.error.set(
          'Une notification reçue est invalide.'
        );
      }
    }
  );

  this.loadNotifications();
};

    client.onWebSocketClose = () => {
      if (generation === this.generation) {
        this.connected.set(false);
      }
    };

    client.onStompError = () => {
      if (generation === this.generation) {
        this.error.set(
          'Erreur de connexion aux notifications.'
        );
      }
    };

    client.onWebSocketError = () => {
      if (generation === this.generation) {
        this.connected.set(false);
      }
    };

    client.activate();
  }

  loadNotifications(): void {
    if (this.currentUserId === null) {
      return;
    }

    this.restSubscription?.unsubscribe();

    const generation = this.generation;

    this.loading.set(true);
    this.error.set(null);

    this.restSubscription = this.http.get<AppNotification[]>(
      `${this.apiUrl}/utilisateurs/me/notifications`
    ).subscribe({
      next: notifications => {
        if (generation !== this.generation) {
          return;
        }

        this.mergeNotifications(notifications);
        this.loading.set(false);
      },

      error: (error: HttpErrorResponse) => {
        if (generation !== this.generation) {
          return;
        }

        this.error.set(
          typeof error.error?.message === 'string'
            ? error.error.message
            : 'Impossible de charger les notifications.'
        );

        this.loading.set(false);
      }
    });
  }

  markAsRead(
    notificationId: number
  ): Observable<NotificationReadResponse> {
    return new Observable<NotificationReadResponse>(subscriber => {
      if (
        this.currentUserId === null ||
        !Number.isInteger(notificationId) ||
        notificationId <= 0
      ) {
        subscriber.error(
          new Error('Notification ou utilisateur invalide.')
        );
        return;
      }

      const generation = this.generation;

      if (this.markingAsReadIds().has(notificationId)) {
        subscriber.complete();
        return;
      }

      this.markingAsReadIds.update(ids => {
        const updated = new Set(ids);
        updated.add(notificationId);
        return updated;
      });

      const subscription = this.http.patch<NotificationReadResponse>(
        `${this.apiUrl}/notifications/${notificationId}/read`,
        null
      ).subscribe({
        next: response => {
          if (generation === this.generation) {
            this.notificationState.update(notifications =>
              notifications.map(notification =>
                notification.notificationId === notificationId
                  ? {
                      ...notification,
                      luA: response.luA
                    }
                  : notification
              )
            );
          }

          subscriber.next(response);
        },

        error: error => {
          subscriber.error(error);
        },

        complete: () => {
          subscriber.complete();
        }
      });

      return () => {
        subscription.unsubscribe();

        if (generation === this.generation) {
          this.markingAsReadIds.update(ids => {
            const updated = new Set(ids);
            updated.delete(notificationId);
            return updated;
          });
        }
      };
    });
  }

  markAllAsRead(): Observable<MarkAllNotificationsReadResponse> {
    return new Observable<MarkAllNotificationsReadResponse>(subscriber => {
      if (this.currentUserId === null) {
        subscriber.error(
          new Error('Utilisateur invalide.')
        );
        return;
      }

      if (this.readAllInProgress) {
        subscriber.complete();
        return;
      }

      const generation = this.generation;

      const unreadIds = new Set(
        this.notifications()
          .filter(notification => notification.luA === null)
          .map(notification => notification.notificationId)
      );

      this.readAllInProgress = true;
      this.markingAllAsRead.set(true);

      const subscription = this.http.patch<MarkAllNotificationsReadResponse>(
        `${this.apiUrl}/notifications/read-all`,
        null
      ).subscribe({
        next: response => {
          if (generation === this.generation) {
            const readAt = new Date().toISOString();

            this.notificationState.update(notifications =>
              notifications.map(notification =>
                unreadIds.has(notification.notificationId) &&
                notification.luA === null
                  ? {
                      ...notification,
                      luA: readAt
                    }
                  : notification
              )
            );

            this.loadNotifications();
          }

          subscriber.next(response);
        },

        error: error => {
          subscriber.error(error);
        },

        complete: () => {
          subscriber.complete();
        }
      });

      return () => {
        subscription.unsubscribe();

        if (generation === this.generation) {
          this.readAllInProgress = false;
          this.markingAllAsRead.set(false);
        }
      };
    });
  }

  getPendingInvitations(): Observable<WorkspaceInvitation[]> {
    return this.http.get<WorkspaceInvitation[]>(
      `${this.apiUrl}/utilisateurs/me/invitations`
    );
  }

  acceptInvitation(
    invitationId: number
  ): Observable<unknown> {
    return this.http.post<unknown>(
      `${this.apiUrl}/invitations/${invitationId}/accept`,
      null
    );
  }

  declineInvitation(
    invitationId: number
  ): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/invitations/${invitationId}/decline`,
      null
    );
  }

  addNotification(notification: AppNotification): void {
    if (
      !Number.isInteger(notification.notificationId) ||
      notification.notificationId <= 0
    ) {
      return;
    }

    this.mergeNotifications([notification]);
  }

  disconnect(): void {
    this.generation++;

    this.restSubscription?.unsubscribe();
    this.restSubscription = null;

    this.stompSubscription?.unsubscribe();
    this.stompSubscription = null;

    const client = this.client;
    this.client = null;

    if (client) {
      void client.deactivate();
    }

    this.currentUserId = null;
    this.notificationState.set([]);
    this.connected.set(false);
    this.loading.set(false);
    this.error.set(null);
    this.markingAllAsRead.set(false);
    this.markingAsReadIds.set(new Set());
    this.readAllInProgress = false;
  }

private mergeNotifications(
  incoming: AppNotification[]
): void {
  this.notificationState.update(current => {
    const byId = new Map<number, AppNotification>();

    for (const notification of current) {
      byId.set(
        notification.notificationId,
        notification
      );
    }

    for (const notification of incoming) {
      if (
        !Number.isInteger(notification.notificationId) ||
        notification.notificationId <= 0
      ) {
        continue;
      }

      const previous = byId.get(
        notification.notificationId
      );

      if (!previous) {
        byId.set(
          notification.notificationId,
          {
            ...notification,
            luA: notification.luA ?? null,
            invitationId: notification.invitationId ?? null,
            actionItemId: notification.actionItemId ?? null,
            sprintId: notification.sprintId ?? null,
            sessionId: notification.sessionId ?? null,
            espaceId: notification.espaceId ?? null
          }
        );

        continue;
      }

      byId.set(
        notification.notificationId,
        {
          ...previous,
          ...notification,

          luA:
            previous.luA ??
            notification.luA ??
            null,

          sprintId:
            notification.sprintId ??
            previous.sprintId ??
            null,

          sessionId:
            notification.sessionId ??
            previous.sessionId ??
            null,

          espaceId:
            notification.espaceId ??
            previous.espaceId ??
            null
        }
      );
    }

    return Array.from(byId.values()).sort(
      (a, b) =>
        new Date(b.envoyeA).getTime() -
        new Date(a.envoyeA).getTime()
    );
  });
}
}
