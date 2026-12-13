
import { Injectable, inject, signal } from '@angular/core';
import {
  Client,
  IMessage,
  StompSubscription
} from '@stomp/stompjs';
import { AuthService } from '../../../auth/auth.service';

import {
  DailyWebSocketEvent
} from '../models/sprint/daily-meeting.model';

export type {
  DailyEventType,
  DailyWebSocketEvent
} from '../models/sprint/daily-meeting.model';

export type DailyConnectionHandler = () => void;

@Injectable({
  providedIn: 'root'
})
export class DailyWebSocketService {

private readonly authService = inject(AuthService);

  private readonly client: Client;

  private dailySubscription: StompSubscription | null = null;
  private currentDailySessionId: number | null = null;

  private dailyEventHandler:
    ((event: DailyWebSocketEvent) => void) | null = null;

  private dailyConnectionHandler:
    DailyConnectionHandler | null = null;

  private readonly workspaceSubscriptions =
    new Map<number, StompSubscription>();

  private readonly workspaceEventHandlers =
    new Map<number, (event: DailyWebSocketEvent) => void>();

  readonly connected = signal(false);
  readonly lastEvent = signal<DailyWebSocketEvent | null>(null);
  readonly connectionVersion = signal(0);

  constructor() {
    this.client = new Client({
      brokerURL: 'ws://localhost:8080/ws',
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

beforeConnect: async () => {
  const token = await this.authService.getValidAccessToken();

  this.client.connectHeaders = {
    Authorization: `Bearer ${token}`
  };
},

      debug: message => {
        console.log('[STOMP]', message);
      },

      onConnect: () => {
        console.log('Daily WebSocket connected');

        this.connected.set(true);
        this.connectionVersion.update(version => version + 1);

        this.dailySubscription = null;
        this.workspaceSubscriptions.clear();

        this.subscribeToDailyIfNeeded();
        this.subscribeToWorkspacesIfNeeded();
        this.notifyDailyConnected();
      },

      onDisconnect: () => {
        console.log('Daily WebSocket disconnected');
        this.markDisconnected();
      },

      onWebSocketClose: () => {
        console.warn('Daily WebSocket connection closed');
        this.markDisconnected();
      },

      onStompError: frame => {
        console.error(
          'STOMP error:',
          frame.headers['message'],
          frame.body
        );

        this.connected.set(false);
      },

      onWebSocketError: error => {
        console.error('WebSocket error:', error);
        this.connected.set(false);
      }
    });
  }

  connect(
    sessionId: number,
    onEvent?: (event: DailyWebSocketEvent) => void,
    onConnected?: DailyConnectionHandler
  ): void {
    if (!sessionId) {
      console.warn('Daily WebSocket: sessionId manquant.');
      return;
    }

    if (this.currentDailySessionId === sessionId) {
      this.dailyEventHandler = onEvent ?? null;
      this.dailyConnectionHandler = onConnected ?? null;

      this.activateClient();

      if (this.client.connected) {
        this.subscribeToDailyIfNeeded();
        this.notifyDailyConnected();
      }

      return;
    }

    this.disconnectDaily();

    this.currentDailySessionId = sessionId;
    this.dailyEventHandler = onEvent ?? null;
    this.dailyConnectionHandler = onConnected ?? null;

    this.activateClient();

    if (this.client.connected) {
      this.subscribeToDailyIfNeeded();
      this.notifyDailyConnected();
    }
  }

  subscribeToWorkspace(
    espaceId: number,
    onEvent?: (event: DailyWebSocketEvent) => void
  ): void {
    if (!espaceId) {
      console.warn('Workspace WebSocket: espaceId manquant.');
      return;
    }

    if (onEvent) {
      this.workspaceEventHandlers.set(espaceId, onEvent);
    } else if (!this.workspaceEventHandlers.has(espaceId)) {
      this.workspaceEventHandlers.set(espaceId, () => {});
    }

    this.activateClient();

    if (this.client.connected) {
      this.subscribeToWorkspaceTopic(espaceId);
    }
  }

  private subscribeToDailyIfNeeded(): void {
    if (
      !this.currentDailySessionId ||
      !this.client.connected ||
      this.dailySubscription
    ) {
      return;
    }

    this.subscribeToDailyTopic(this.currentDailySessionId);
  }

  private subscribeToWorkspacesIfNeeded(): void {
    for (const espaceId of this.workspaceEventHandlers.keys()) {
      this.subscribeToWorkspaceTopic(espaceId);
    }
  }

  private subscribeToDailyTopic(sessionId: number): void {
    if (!this.client.connected || this.dailySubscription) {
      return;
    }

    const topic = `/topic/daily/${sessionId}`;

    this.dailySubscription = this.client.subscribe(
      topic,
      (message: IMessage) => {
        this.handleMessage(
          message,
          this.dailyEventHandler
        );
      }
    );

    console.log(`Subscribed to ${topic}`);
  }

  private subscribeToWorkspaceTopic(espaceId: number): void {
    if (
      !this.client.connected ||
      this.workspaceSubscriptions.has(espaceId)
    ) {
      return;
    }

    const topic = `/topic/workspace/${espaceId}`;

    const subscription = this.client.subscribe(
      topic,
      (message: IMessage) => {
        const handler = this.workspaceEventHandlers.get(espaceId);

        this.handleMessage(message, handler);
      }
    );

    this.workspaceSubscriptions.set(espaceId, subscription);

    console.log(`Subscribed to ${topic}`);
  }

  private activateClient(): void {
    if (this.client.active) {
      return;
    }

    console.log('Activating Daily WebSocket client...');
    this.client.activate();
  }

  private handleMessage(
    message: IMessage,
    onEvent?: ((event: DailyWebSocketEvent) => void) | null
  ): void {
    try {
      const event = JSON.parse(message.body) as DailyWebSocketEvent;

      if (
        !event ||
        typeof event.event !== 'string' ||
        typeof event.sessionId !== 'number'
      ) {
        console.warn('Invalid Daily WebSocket event:', event);
        return;
      }

      console.log('Daily WebSocket event:', event);

      this.lastEvent.set(event);
      onEvent?.(event);

    } catch (error) {
      console.error(
        'Unable to process Daily WebSocket message:',
        error,
        message.body
      );
    }
  }

  private notifyDailyConnected(): void {
    if (
      !this.client.connected ||
      !this.currentDailySessionId
    ) {
      return;
    }

    try {
      this.dailyConnectionHandler?.();
    } catch (error) {
      console.error(
        'Daily connection callback failed:',
        error
      );
    }
  }

  private markDisconnected(): void {
    this.connected.set(false);
    this.dailySubscription = null;
    this.workspaceSubscriptions.clear();
  }

  disconnectDaily(): void {
    if (this.dailySubscription) {
      if (this.client.connected) {
        this.dailySubscription.unsubscribe();
      }

      this.dailySubscription = null;
    }

    this.currentDailySessionId = null;
    this.dailyEventHandler = null;
    this.dailyConnectionHandler = null;
  }

  disconnectWorkspace(espaceId: number): void {
    const subscription =
      this.workspaceSubscriptions.get(espaceId);

    if (subscription) {
      if (this.client.connected) {
        subscription.unsubscribe();
      }

      this.workspaceSubscriptions.delete(espaceId);
    }

    this.workspaceEventHandlers.delete(espaceId);

    console.log(`Unsubscribed from workspace ${espaceId}`);
  }

  disconnect(): void {
    this.disconnectDaily();

    for (
      const espaceId of Array.from(
        this.workspaceEventHandlers.keys()
      )
    ) {
      this.disconnectWorkspace(espaceId);
    }

    if (this.client.active) {
      void this.client.deactivate();
    }

    this.connected.set(false);
    this.dailySubscription = null;
    this.workspaceSubscriptions.clear();
  }
}
