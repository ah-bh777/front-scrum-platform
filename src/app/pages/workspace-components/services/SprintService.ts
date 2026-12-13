import { Injectable, signal } from '@angular/core';

import {
  HttpClient,
  HttpErrorResponse
} from '@angular/common/http';

import {
  Observable,
  Subscription,
  tap
} from 'rxjs';

import {
  SprintDetails,
  SprintUpdateRequest
} from '../models/sprint/sprint-details.model';

export interface SprintResponseDTO {
  id: number;
  titre: string;
  objectif: string | null;
  dureeJours: number | null;
  commFinanceDeDate: string | null;
  termineA: string | null;
  creeA: string;
  statut: 'PLANIFIE' | 'ACTIF' | 'TERMINE' | 'ANNULE';
  espaceId: number;
}

export interface SprintCreateRequest {
  titre: string;
  objectif: string | null;
  espaceId: number;
  userStoryIds: number[];
}

export interface SprintActivateRequest {
  dureeJours?: number;
}

export interface SprintAddUserStoriesRequest {
  userStoryIds: number[];
}

@Injectable({
  providedIn: 'root'
})
export class SprintService {

  private readonly API =
    'http://localhost:8080/api/sprints';

  private loadSubscription: Subscription | null = null;

  constructor(
    private http: HttpClient
  ) {}

  readonly sprint = signal<SprintDetails | null>(null);

  readonly loading = signal(false);

  readonly error = signal<string | null>(null);

  readonly errorStatus = signal<number | null>(null);

  getSprints(): Observable<SprintResponseDTO[]> {

    return this.http.get<SprintResponseDTO[]>(
      this.API
    );

  }

  getSprint(
    sprintId: number
  ): Observable<SprintResponseDTO> {

    return this.http.get<SprintResponseDTO>(
      `${this.API}/${sprintId}`
    );

  }

  getSprintDetails(
    sprintId: number
  ): Observable<SprintDetails> {

    return this.http.get<SprintDetails>(
      `${this.API}/${sprintId}/details`
    );

  }

  createSprint(
    request: SprintCreateRequest
  ): Observable<SprintResponseDTO> {

    return this.http.post<SprintResponseDTO>(
      this.API,
      request
    );

  }

  updateSprint(
    sprintId: number,
    request: SprintUpdateRequest
  ): Observable<SprintDetails> {

    return this.http.patch<SprintDetails>(
      `${this.API}/${sprintId}`,
      request
    ).pipe(

      tap(response => {
        this.applyDetailsResponse(response);
      })

    );

  }

  addUserStories(
    sprintId: number,
    userStoryIds: number[]
  ): Observable<SprintDetails> {

    const request: SprintAddUserStoriesRequest = {
      userStoryIds
    };

    return this.http.post<SprintDetails>(
      `${this.API}/${sprintId}/user-stories`,
      request
    ).pipe(

      tap(response => {
        this.applyDetailsResponse(response);
      })

    );

  }

  retireUserStory(
    sprintId: number,
    associationId: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.API}/${sprintId}/user-stories/${associationId}`
    ).pipe(

      tap(() => {
        this.refreshCurrentSprint(sprintId);
      })

    );

  }

  restoreUserStory(
    sprintId: number,
    associationId: number
  ): Observable<SprintDetails> {

    return this.http.patch<SprintDetails>(
      `${this.API}/${sprintId}/user-stories/${associationId}/restore`,
      null
    ).pipe(

      tap(response => {
        this.applyDetailsResponse(response);
      })

    );

  }

  activateSprint(
    sprintId: number,
    dureeJours?: number
  ): Observable<SprintResponseDTO> {

    const request: SprintActivateRequest =
      dureeJours === undefined
        ? {}
        : { dureeJours };

    return this.http.patch<SprintResponseDTO>(
      `${this.API}/${sprintId}/activate`,
      request
    ).pipe(

      tap(() => {
        this.refreshCurrentSprint(sprintId);
      })

    );

  }

  completeSprint(
    sprintId: number
  ): Observable<SprintResponseDTO> {

    return this.http.patch<SprintResponseDTO>(
      `${this.API}/${sprintId}/complete`,
      null
    ).pipe(

      tap(() => {
        this.refreshCurrentSprint(sprintId);
      })

    );

  }

  cancelSprint(
    sprintId: number
  ): Observable<SprintResponseDTO> {

    return this.http.patch<SprintResponseDTO>(
      `${this.API}/${sprintId}/cancel`,
      null
    ).pipe(

      tap(() => {
        this.refreshCurrentSprint(sprintId);
      })

    );

  }

  private applyDetailsResponse(
    response: SprintDetails
  ): void {

    const current = this.sprint();

    if (
      current &&
      current.sprintId === response.sprintId &&
      current.espaceId === response.espaceId
    ) {

      this.sprint.set(response);

    }

  }

  private refreshCurrentSprint(
    sprintId: number
  ): void {

    if (this.sprint()?.sprintId === sprintId) {

      this.loadSprint(sprintId);

    }

  }

  loadSprint(
    sprintId: number
  ): void {

    this.loadSubscription?.unsubscribe();
    this.loadSubscription = null;

    this.sprint.set(null);
    this.error.set(null);
    this.errorStatus.set(null);
    this.loading.set(true);

    this.loadSubscription =
      this.getSprintDetails(sprintId)
        .subscribe({

          next: response => {

            this.sprint.set(response);
            this.loading.set(false);

          },

          error: (err: HttpErrorResponse) => {

            this.sprint.set(null);
            this.errorStatus.set(err.status);
            this.error.set(this.getErrorMessage(err));
            this.loading.set(false);

          }

        });

  }

  clearSprint(): void {

    this.loadSubscription?.unsubscribe();
    this.loadSubscription = null;

    this.sprint.set(null);
    this.error.set(null);
    this.errorStatus.set(null);
    this.loading.set(false);

  }

  getErrorMessage(
    error: HttpErrorResponse
  ): string {

    const body = error.error;

    const candidates = [
      body?.message,
      body?.detail,
      body?.reason
    ];

    const businessMessage = candidates.find(
      value =>
        typeof value === 'string' &&
        value.trim().length > 0
    );

    switch (error.status) {

      case 400:

        return businessMessage ??
          'Les données du Sprint sont invalides.';

      case 401:

        return 'Votre session a expiré.';

      case 403:

        return "Vous n'êtes pas autorisé à effectuer cette opération.";

      case 404:

        return businessMessage ??
          "Le Sprint ou la User Story n'existe pas.";

      case 409:

        return businessMessage ??
          "Cette opération est incompatible avec l'état actuel du Sprint.";

      case 0:

        return 'Impossible de contacter le serveur.';

      default:

        return 'Une erreur est survenue lors de cette opération.';

    }

  }

}