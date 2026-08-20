  import {
    Injectable,
    inject,
    signal
  } from '@angular/core';

  import {
    HttpClient
  } from '@angular/common/http';

  import {
    PokerSession
  } from '../models/sprint/poker.model';

  const API_BASE_URL = 'http://localhost:8080/api';

  @Injectable({
    providedIn: 'root'
  })
  export class PokerService {

    private readonly http = inject(HttpClient);

    readonly session = signal<PokerSession | null>(null);

    readonly loading = signal(false);

    readonly error = signal<string | null>(null);


    loadSession(sessionId: number): void {

      this.loading.set(true);

      this.error.set(null);

      this.http
        .get<PokerSession>(
          `${API_BASE_URL}/sessions/${sessionId}/poker`
        )
        .subscribe({

          next: session => {

            this.session.set(session);

            this.loading.set(false);

            console.log('Poker session:', session);

          },

          error: err => {

            console.error(
              'Unable to load poker session',
              err
            );

            this.error.set(
              'Impossible de charger la session Planning Poker.'
            );

            this.loading.set(false);

          }

        });

    }

  }