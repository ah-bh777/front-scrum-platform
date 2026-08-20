import {
  Injectable,
  inject,
  signal
} from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { RetroResponse } from '../models/sprint/retro.model';


const API_BASE_URL =
  'http://localhost:8080/api';


@Injectable({
  providedIn: 'root'
})
export class RetroService {

  private readonly http =
    inject(HttpClient);


  readonly session =
    signal<RetroResponse | null>(null);


  readonly loading =
    signal(false);


  readonly error =
    signal<string | null>(null);


  loadSession(sessionId: number): void {

    this.loading.set(true);

    this.error.set(null);


    this.http
      .get<RetroResponse>(
        `${API_BASE_URL}/sessions/${sessionId}/retro`
      )
      .subscribe({

        next: (session) => {

          console.log(
            'RETRO API RESPONSE:',
            session
          );

          this.session.set(session);

          this.loading.set(false);

        },


        error: (error) => {

          console.error(
            'Unable to load retrospective session:',
            error
          );

          this.session.set(null);

          this.error.set(
            'Impossible de charger la session de rétrospective.'
          );

          this.loading.set(false);

        }

      });

  }


  clear(): void {

    this.session.set(null);

    this.error.set(null);

  }

}
