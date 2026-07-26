import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { SprintDetails } from '../models/sprint/sprint-details.model';

@Injectable({
  providedIn: 'root'
})
export class SprintService {

  private readonly API = 'http://localhost:8080/api/sprints';

  constructor(
    private http: HttpClient
  ) {}

  // ==========================
  // State
  // ==========================

  readonly sprint = signal<SprintDetails | null>(null);

  readonly loading = signal(false);

  readonly error = signal<string | null>(null);

  // ==========================
  // Actions
  // ==========================

  loadSprint(sprintId: number): void {

    this.loading.set(true);
    this.error.set(null);

    this.http
      .get<SprintDetails>(`${this.API}/${sprintId}/details`)
      .subscribe({

        next: (response) => {

          this.sprint.set(response);

          this.loading.set(false);

        },

        error: (err) => {

          console.error(err);

          this.error.set('Unable to load sprint.');

          this.loading.set(false);

        }

      });

  }

  clearSprint(): void {

    this.sprint.set(null);

    this.error.set(null);

    this.loading.set(false);

  }

}