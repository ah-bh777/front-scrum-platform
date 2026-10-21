
import {
  Injectable,
  signal
} from '@angular/core';

import {
  Client,
  IMessage,
  StompSubscription
} from '@stomp/stompjs';

import {
  DailyWebSocketEvent
} from '../models/sprint/daily-meeting.model';

// Preserve imports used by existing components.
export type {
  DailyEventType,
  DailyWebSocketEvent
} from '../models/sprint/daily-meeting.model';


// ============================================================
// WEBSOCKET CONNECTION CALLBACK
// ============================================================

export type DailyConnectionHandler = () => void;


// ============================================================
// DAILY WEBSOCKET SERVICE
// ============================================================

@Injectable({
  providedIn: 'root'
})
export class DailyWebSocketService {

  // ============================================================
  // STOMP CLIENT
  // ============================================================

  private readonly client: Client;


  // ============================================================
  // DAILY SUBSCRIPTION
  // ============================================================

  private dailySubscription:
    StompSubscription | null = null;

  private currentDailySessionId:
    number | null = null;

  private dailyEventHandler:
    ((event: DailyWebSocketEvent) => void) | null = null;

  // Called after the Daily topic has been subscribed.
  // The page can reload its meeting and reservations.
  private dailyConnectionHandler:
    DailyConnectionHandler | null = null;


  // ============================================================
  // WORKSPACE SUBSCRIPTIONS
  //
  // Keep desired workspace subscriptions separate from
  // subscriptions belonging to the current STOMP connection.
  // ============================================================

  private readonly workspaceSubscriptions =
    new Map<number, StompSubscription>();

  private readonly workspaceEventHandlers =
    new Map<
      number,
      (event: DailyWebSocketEvent) => void
    >();


  // ============================================================
  // CONNECTION STATE
  // ============================================================

  readonly connected = signal(false);

  readonly lastEvent =
    signal<DailyWebSocketEvent | null>(null);

  // Increases whenever STOMP successfully connects.
  // Useful for debugging and reactive connection tracking.
  readonly connectionVersion = signal(0);


  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor() {

    this.client = new Client({

      // Native WebSocket. No SockJS.
      brokerURL: 'ws://localhost:8080/ws',

      // Automatic reconnect after a lost connection.
      reconnectDelay: 5000,

      // Detect a connection that has stopped responding.
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      debug: message => {
        console.log('[STOMP]', message);
      },

      // --------------------------------------------------------
      // CONNECTED / RECONNECTED
      // --------------------------------------------------------

      onConnect: () => {

        console.log(
          'Daily WebSocket connected'
        );

        this.connected.set(true);

        this.connectionVersion.update(
          version => version + 1
        );

        // Subscription objects from a previous connection
        // must never be reused.
        this.dailySubscription = null;
        this.workspaceSubscriptions.clear();

        // Subscribe before requesting fresh snapshots,
        // reducing the chance of missing new events.
        this.subscribeToDailyIfNeeded();

        this.subscribeToWorkspacesIfNeeded();

        // Notify the Daily page after subscriptions exist.
        // The page will load meeting + reservations.
        this.notifyDailyConnected();
      },

      // --------------------------------------------------------
      // CLEAN STOMP DISCONNECT
      // --------------------------------------------------------

      onDisconnect: () => {

        console.log(
          'Daily WebSocket disconnected'
        );

        this.markDisconnected();
      },

      // --------------------------------------------------------
      // WEBSOCKET CLOSED UNEXPECTEDLY
      // --------------------------------------------------------

      onWebSocketClose: () => {

        console.warn(
          'Daily WebSocket connection closed'
        );

        this.markDisconnected();
      },

      // --------------------------------------------------------
      // STOMP ERROR
      // --------------------------------------------------------

      onStompError: frame => {

        console.error(
          'STOMP error:',
          frame.headers['message'],
          frame.body
        );

        this.connected.set(false);
      },

      // --------------------------------------------------------
      // WEBSOCKET ERROR
      // --------------------------------------------------------

      onWebSocketError: error => {

        console.error(
          'WebSocket error:',
          error
        );

        this.connected.set(false);
      }

    });
  }


  // ============================================================
  // CONNECT TO DAILY
  //
  // Existing usage remains valid:
  //
  // connect(sessionId, event => { ... });
  //
  // New optional third argument:
  //
  // connect(
  //   sessionId,
  //   event => { ... },
  //   () => reloadSnapshots()
  // );
  // ============================================================

  connect(
    sessionId: number,
    onEvent?: (
      event: DailyWebSocketEvent
    ) => void,
    onConnected?: DailyConnectionHandler
  ): void {

    if (!sessionId) {

      console.warn(
        'Daily WebSocket: sessionId manquant.'
      );

      return;
    }

    // If the page reconnects to the same session,
    // update callbacks without duplicating subscriptions.
    if (
      this.currentDailySessionId === sessionId
    ) {

      this.dailyEventHandler =
        onEvent ?? null;

      this.dailyConnectionHandler =
        onConnected ?? null;

      this.activateClient();

      if (this.client.connected) {

        this.subscribeToDailyIfNeeded();

        this.notifyDailyConnected();
      }

      return;
    }

    // Only remove the previous Daily subscription.
    // Workspace subscriptions remain active.
    this.disconnectDaily();

    this.currentDailySessionId = sessionId;

    this.dailyEventHandler =
      onEvent ?? null;

    this.dailyConnectionHandler =
      onConnected ?? null;

    this.activateClient();

    // Important: if another component already established
    // the STOMP connection, subscribe immediately.
    if (this.client.connected) {

      this.subscribeToDailyIfNeeded();

      this.notifyDailyConnected();
    }
  }


  // ============================================================
  // SUBSCRIBE TO WORKSPACE
  //
  // /topic/workspace/{espaceId}
  //
  // Preserves existing workspace functionality.
  // ============================================================

  subscribeToWorkspace(
    espaceId: number,
    onEvent?: (
      event: DailyWebSocketEvent
    ) => void
  ): void {

    if (!espaceId) {

      console.warn(
        'Workspace WebSocket: espaceId manquant.'
      );

      return;
    }

    if (onEvent) {

      this.workspaceEventHandlers.set(
        espaceId,
        onEvent
      );

    } else if (
      !this.workspaceEventHandlers.has(espaceId)
    ) {

      // Register a subscription even without a callback.
      this.workspaceEventHandlers.set(
        espaceId,
        () => {}
      );
    }

    this.activateClient();

    if (this.client.connected) {

      this.subscribeToWorkspaceTopic(
        espaceId
      );
    }
  }


  // ============================================================
  // SUBSCRIBE TO DAILY IF NEEDED
  // ============================================================

  private subscribeToDailyIfNeeded(): void {

    if (
      !this.currentDailySessionId ||
      !this.client.connected ||
      this.dailySubscription
    ) {

      return;
    }

    this.subscribeToDailyTopic(
      this.currentDailySessionId
    );
  }


  // ============================================================
  // SUBSCRIBE TO WORKSPACES IF NEEDED
  // ============================================================

  private subscribeToWorkspacesIfNeeded(): void {

    for (
      const espaceId
      of this.workspaceEventHandlers.keys()
    ) {

      this.subscribeToWorkspaceTopic(
        espaceId
      );
    }
  }


  // ============================================================
  // SUBSCRIBE TO DAILY TOPIC
  // ============================================================

  private subscribeToDailyTopic(
    sessionId: number
  ): void {

    if (
      !this.client.connected ||
      this.dailySubscription
    ) {

      return;
    }

    const topic =
      `/topic/daily/${sessionId}`;

    this.dailySubscription =
      this.client.subscribe(
        topic,
        (message: IMessage) => {

          this.handleMessage(
            message,
            this.dailyEventHandler
          );
        }
      );

    console.log(
      `Subscribed to ${topic}`
    );
  }


  // ============================================================
  // SUBSCRIBE TO WORKSPACE TOPIC
  // ============================================================

  private subscribeToWorkspaceTopic(
    espaceId: number
  ): void {

    if (
      !this.client.connected ||
      this.workspaceSubscriptions.has(espaceId)
    ) {

      return;
    }

    const topic =
      `/topic/workspace/${espaceId}`;

    const subscription =
      this.client.subscribe(
        topic,
        (message: IMessage) => {

          const handler =
            this.workspaceEventHandlers.get(
              espaceId
            );

          this.handleMessage(
            message,
            handler
          );
        }
      );

    this.workspaceSubscriptions.set(
      espaceId,
      subscription
    );

    console.log(
      `Subscribed to ${topic}`
    );
  }


  // ============================================================
  // ACTIVATE STOMP CLIENT
  // ============================================================

  private activateClient(): void {

    if (this.client.active) {
      return;
    }

    console.log(
      'Activating Daily WebSocket client...'
    );

    this.client.activate();
  }


  // ============================================================
  // HANDLE INCOMING MESSAGE
  //
  // Supports:
  // - STORY_RESERVED
  // - STORY_RELEASED
  // - STORY_RESERVATION_EXPIRED
  // - CONTENT_ADDED
  // - SUBMISSION_COMPLETED
  // - existing Daily events
  // ============================================================

  private handleMessage(
    message: IMessage,
    onEvent?:
      | ((event: DailyWebSocketEvent) => void)
      | null
  ): void {

    try {

      const event = JSON.parse(
        message.body
      ) as DailyWebSocketEvent;

      if (
        !event ||
        typeof event.event !== 'string' ||
        typeof event.sessionId !== 'number'
      ) {

        console.warn(
          'Invalid Daily WebSocket event:',
          event
        );

        return;
      }

      console.log(
        'Daily WebSocket event:',
        event
      );

      this.lastEvent.set(event);

      if (onEvent) {

        onEvent(event);
      }

    } catch (error) {

      console.error(
        'Unable to process Daily WebSocket message:',
        error,
        message.body
      );
    }
  }


  // ============================================================
  // NOTIFY DAILY PAGE OF CONNECTION
  //
  // The callback runs on initial connection and reconnect.
  //
  // The page should call:
  //
  // dailyService.loadMeeting(sessionId);
  // dailyService.loadReservations(sessionId);
  //
  // Do not clear local drafts during resynchronization.
  // ============================================================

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


  // ============================================================
  // MARK DISCONNECTED
  // ============================================================

  private markDisconnected(): void {

    this.connected.set(false);

    // These STOMP subscription objects belong to
    // the closed connection.
    this.dailySubscription = null;

    this.workspaceSubscriptions.clear();

    // Keep desired Daily/workspace callbacks and IDs.
    // They will be resubscribed after reconnect.
  }


  // ============================================================
  // DISCONNECT DAILY ONLY
  //
  // Does not close workspace subscriptions.
  // ============================================================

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


  // ============================================================
  // DISCONNECT WORKSPACE
  // ============================================================

  disconnectWorkspace(
    espaceId: number
  ): void {

    const subscription =
      this.workspaceSubscriptions.get(
        espaceId
      );

    if (subscription) {

      if (this.client.connected) {

        subscription.unsubscribe();
      }

      this.workspaceSubscriptions.delete(
        espaceId
      );
    }

    this.workspaceEventHandlers.delete(
      espaceId
    );

    console.log(
      `Unsubscribed from workspace ${espaceId}`
    );
  }


  // ============================================================
  // DISCONNECT EVERYTHING
  //
  // Use only when the entire WebSocket client should stop.
  // ============================================================

  disconnect(): void {

    this.disconnectDaily();

    for (
      const espaceId
      of Array.from(
        this.workspaceEventHandlers.keys()
      )
    ) {

      this.disconnectWorkspace(
        espaceId
      );
    }

    if (this.client.active) {

      void this.client.deactivate();
    }

    this.connected.set(false);

    this.dailySubscription = null;

    this.workspaceSubscriptions.clear();
  }

}
