
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ActionItemService } from '../../../../pages/workspace-components/services/action-item-service';

import { NotificationService } from '../notification.service.ts';
import {
  AppNotification,
  WorkspaceInvitation
} from '../notification.model';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [
    DatePipe,
    MatBadgeModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './notification-bell.html',
  styleUrl: './notification-bell.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotificationBellComponent {
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly snackBar = inject(MatSnackBar);

  readonly userId = input<number | null>(null);
  readonly workspaceChanged = output<void>();

  readonly notifications = this.notificationService.notifications;
  readonly unreadCount = this.notificationService.unreadCount;
  readonly loading = this.notificationService.loading;
  readonly error = this.notificationService.error;
  readonly markingAllAsRead = this.notificationService.markingAllAsRead;
  readonly markingAsReadIds = this.notificationService.markingAsReadIds;

  readonly invitations = signal<WorkspaceInvitation[]>([]);
  readonly invitationsLoading = signal(false);
  readonly actionLoadingId = signal<number | null>(null);

  private readonly resolvedInvitationIds = signal<number[]>([]);
  private invitationRequestId = 0;

  private readonly router = inject(Router);
  private readonly actionItemService = inject(ActionItemService);

readonly navigationLoadingId = signal<number | null>(null);



  readonly pendingInvitationIds = computed(() => {
    const resolved = new Set(this.resolvedInvitationIds());

    return new Set(
      this.invitations()
        .filter(invitation =>
          invitation.statut === 'EN_ATTENTE' &&
          !resolved.has(invitation.invitationId) &&
          new Date(invitation.expireA).getTime() > Date.now()
        )
        .map(invitation => invitation.invitationId)
    );
  });

  readonly hasNotifications = computed(() =>
    this.notifications().length > 0
  );

  onMenuOpened(): void {
    this.refreshInvitations();
  }

  refreshNotifications(): void {
    const userId = this.userId();

    if (userId === null) {
      return;
    }

    this.notificationService.loadNotifications(userId);
    this.refreshInvitations();
  }

  openActionItem(notification: AppNotification): void {
  const actionItemId = notification.actionItemId;
  const userId = this.userId();

  if (
    actionItemId === null ||
    userId === null ||
    this.navigationLoadingId() !== null
  ) {
    return;
  }

  this.navigationLoadingId.set(notification.notificationId);

  this.actionItemService
    .getNavigationContext(actionItemId)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: context => {
        this.navigationLoadingId.set(null);

        if (this.userId() !== userId) {
          return;
        }

        if (notification.luA === null) {
          this.markAsRead(notification);
        }

        void this.router.navigate(
          [
            '/workspace',
            context.espaceId,
            'sprints',
            context.sprintId,
            'action-items'
          ],
          {
            queryParams: {
              actionItemId: context.actionItemId
            }
          }
        );
      },
      error: (error: HttpErrorResponse) => {
        this.navigationLoadingId.set(null);

        if (this.userId() !== userId) {
          return;
        }

        this.snackBar.open(
          error.status === 404
            ? 'Cet Action Item est introuvable.'
            : error.status === 403
              ? 'Accès refusé à cet Action Item.'
              : 'Impossible d’ouvrir cet Action Item.',
          'Fermer',
          { duration: 4000 }
        );
      }
    });
}

  refreshInvitations(): void {
    const userId = this.userId();

    if (userId === null) {
      this.invitations.set([]);
      return;
    }

    const requestId = ++this.invitationRequestId;

    this.invitationsLoading.set(true);

    this.notificationService
      .getPendingInvitations(userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: invitations => {
          if (
            requestId !== this.invitationRequestId ||
            this.userId() !== userId
          ) {
            return;
          }

          this.invitations.set(invitations);
          this.invitationsLoading.set(false);
        },
        error: () => {
          if (
            requestId !== this.invitationRequestId ||
            this.userId() !== userId
          ) {
            return;
          }

          this.invitations.set([]);
          this.invitationsLoading.set(false);

          this.snackBar.open(
            'Impossible de charger les invitations.',
            'Fermer',
            { duration: 3500 }
          );
        }
      });
  }

  isPendingInvitation(notification: AppNotification): boolean {
    return (
      notification.invitationId !== null &&
      this.pendingInvitationIds().has(notification.invitationId)
    );
  }

  isMarkingAsRead(notificationId: number): boolean {
    return this.markingAsReadIds().has(notificationId);
  }

  markAsRead(notification: AppNotification): void {
    const userId = this.userId();

    if (
      userId === null ||
      notification.luA !== null ||
      this.isMarkingAsRead(notification.notificationId) ||
      this.markingAllAsRead()
    ) {
      return;
    }

    this.notificationService
      .markAsRead(notification.notificationId, userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => {
          if (this.userId() !== userId) {
            return;
          }

          this.snackBar.open(
            'Impossible de marquer la notification comme lue.',
            'Fermer',
            { duration: 3500 }
          );
        }
      });
  }

  markAllAsRead(): void {
    const userId = this.userId();

    if (
      userId === null ||
      this.unreadCount() === 0 ||
      this.markingAllAsRead()
    ) {
      return;
    }

    this.notificationService
      .markAllAsRead(userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => {
          if (this.userId() !== userId) {
            return;
          }

          this.snackBar.open(
            `${response.updated} notification(s) marquée(s) comme lue(s).`,
            'Fermer',
            { duration: 3000 }
          );
        },
        error: () => {
          if (this.userId() !== userId) {
            return;
          }

          this.snackBar.open(
            'Impossible de marquer toutes les notifications comme lues.',
            'Fermer',
            { duration: 3500 }
          );
        }
      });
  }

  acceptInvitation(notification: AppNotification): void {
    this.respondToInvitation(notification, 'accept');
  }

  declineInvitation(notification: AppNotification): void {
    this.respondToInvitation(notification, 'decline');
  }

  getNotificationIcon(notification: AppNotification): string {
    if (notification.invitationId !== null) {
      return 'mail_outline';
    }

    if (notification.actionItemId !== null) {
      return 'assignment_outlined';
    }

    return 'notifications_none';
  }

  private respondToInvitation(
    notification: AppNotification,
    action: 'accept' | 'decline'
  ): void {
    const userId = this.userId();
    const invitationId = notification.invitationId;

    if (
      userId === null ||
      invitationId === null ||
      this.actionLoadingId() !== null ||
      !this.isPendingInvitation(notification)
    ) {
      return;
    }

    this.actionLoadingId.set(invitationId);

    const request$ = action === 'accept'
      ? this.notificationService.acceptInvitation(invitationId, userId)
      : this.notificationService.declineInvitation(invitationId, userId);

    request$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          if (this.userId() !== userId) {
            return;
          }

          this.resolvedInvitationIds.update(ids => [
            ...ids,
            invitationId
          ]);

          this.invitations.update(invitations =>
            invitations.filter(
              invitation => invitation.invitationId !== invitationId
            )
          );

          this.actionLoadingId.set(null);

          this.snackBar.open(
            action === 'accept'
              ? 'Invitation acceptée avec succès.'
              : 'Invitation refusée.',
            'Fermer',
            { duration: 3000 }
          );

          if (action === 'accept') {
            this.workspaceChanged.emit();
          }

          this.refreshInvitations();
        },
        error: (error: HttpErrorResponse) => {
          if (this.userId() !== userId) {
            return;
          }

          this.actionLoadingId.set(null);

          this.snackBar.open(
            typeof error.error?.message === 'string'
              ? error.error.message
              : 'Impossible de traiter cette invitation.',
            'Fermer',
            { duration: 4000 }
          );

          this.refreshInvitations();
        }
      });
  }
}
