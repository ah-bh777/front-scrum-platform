import {
  Injectable,
  inject,
  signal
} from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { DailySession } from '../../workspace-components/models/sprint/daily.model'

@Injectable({
  providedIn: 'root'
})
export class DailyService {

  private readonly http = inject(HttpClient);

  private readonly API =
    'http://localhost:8080/api/sessions';

  readonly session =
    signal<DailySession | null>(null);

  readonly loading =
    signal(false);

  readonly error =
    signal<string | null>(null);


  loadSession(
    sessionId: number
  ): void {

    if (!sessionId) {
      return;
    }

    this.loading.set(true);

    this.error.set(null);

    this.http
      .get<DailySession>(
        `${this.API}/${sessionId}/daily`
      )
      .subscribe({

        next: session => {

          this.session.set(session);

          this.loading.set(false);

        },

        error: err => {

          console.error(
            'Unable to load Daily session',
            err
          );

          this.error.set(
            'Impossible de charger la session Daily.'
          );

          this.loading.set(false);

        }

      });

  }

}