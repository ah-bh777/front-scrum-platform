import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subscription, tap } from 'rxjs';

import {
  DailyMeeting,
  DailyStoryOption,
  JoinDailyRequest,
  AddDailyContentRequest,
  UpdateDailyContentRequest,
  ChangeDailyStatusRequest,
  DailyStoryReservation,
  DailyStoryReservationRequest,
  DailySubmissionRequest
} from '../models/sprint/daily-meeting.model';

@Injectable({
  providedIn: 'root'
})
export class DailyMeetingService {

  private readonly http = inject(HttpClient);

  private readonly API = 'http://localhost:8080/api/daily';

  private activeDailyRequest?: Subscription;

  private meetingRequest?: Subscription;

  private activeDailyWorkspaceId: number | null = null;

  readonly meeting = signal<DailyMeeting | null>(null);
  readonly activeDaily = signal<DailyMeeting | null>(null);
  readonly loading = signal(false);
  readonly activeDailyLoading = signal(false);
  readonly stories = signal<DailyStoryOption[]>([]);
  readonly storiesLoading = signal(false);
  readonly error = signal<string | null>(null);

  readonly reservations = signal<DailyStoryReservation[]>([]);
  readonly reservationsLoading = signal(false);
  readonly reservationsError = signal<string | null>(null);

  readonly submitting = signal(false);

  createDaily(
    espaceId: number,
    sprintId: number,
    titre: string
  ): Observable<DailyMeeting> {
    return this.http.post<DailyMeeting>(
      `${this.API}/workspaces/${espaceId}/sprints/${sprintId}`,
      { titre }
    );
  }

  loadActiveDaily(espaceId: number): void {
    this.activeDailyRequest?.unsubscribe();
    this.activeDailyRequest = undefined;

    if (!espaceId) {
      this.activeDailyWorkspaceId = null;
      this.activeDaily.set(null);
      this.activeDailyLoading.set(false);
      return;
    }

    if (this.activeDailyWorkspaceId !== espaceId) {
      this.activeDaily.set(null);
    }

    this.activeDailyWorkspaceId = espaceId;
    this.activeDailyLoading.set(true);

    const requestWorkspaceId = espaceId;

    this.activeDailyRequest = this.http
      .get<DailyMeeting>(
        `${this.API}/workspaces/${espaceId}/active`
      )
      .subscribe({
        next: daily => {
          if (this.activeDailyWorkspaceId !== requestWorkspaceId) {
            return;
          }

          this.activeDaily.set(
            daily?.session?.statut === 'ACTIVE' &&
            daily.session.dateFin == null
              ? daily
              : null
          );

          this.activeDailyLoading.set(false);
        },

        error: err => {
          if (this.activeDailyWorkspaceId !== requestWorkspaceId) {
            return;
          }

          this.activeDaily.set(null);
          this.activeDailyLoading.set(false);

          if (err.status !== 404 && err.status !== 204) {
            console.error(
              'Unable to load active Daily:',
              err
            );
          }
        }
      });
  }

  clearActiveDaily(sessionId?: number): void {
    const current = this.activeDaily();

    if (
      sessionId !== undefined &&
      current &&
      current.session.sessionId !== sessionId
    ) {
      return;
    }

    this.activeDailyRequest?.unsubscribe();
    this.activeDailyRequest = undefined;

    this.activeDaily.set(null);
    this.activeDailyLoading.set(false);
  }

  loadMeeting(sessionId: number): void {
    this.meetingRequest?.unsubscribe();
    this.meetingRequest = undefined;

    if (!sessionId) {
      this.meeting.set(null);
      this.loading.set(false);
      return;
    }

    const current = this.meeting();

    if (current?.session.sessionId !== sessionId) {
      this.meeting.set(null);
    }

    this.loading.set(true);
    this.error.set(null);

    this.meetingRequest = this.http
      .get<DailyMeeting>(
        `${this.API}/${sessionId}`
      )
      .subscribe({
        next: meeting => {
          this.meeting.set(meeting);

          if (meeting.session.statut !== 'ACTIVE') {
            this.clearActiveDaily(sessionId);
          }

          this.loading.set(false);
        },

        error: err => {
          console.error(
            'Unable to load Daily Meeting:',
            err
          );

          this.error.set(
            'Impossible de charger la réunion Daily.'
          );

          this.loading.set(false);
        }
      });
  }

  loadStories(sprintId: number): void {
    if (!sprintId) {
      return;
    }

    this.storiesLoading.set(true);

    this.http
      .get<DailyStoryOption[]>(
        `${this.API}/sprints/${sprintId}/stories`
      )
      .subscribe({
        next: stories => {
          this.stories.set(stories);
          this.storiesLoading.set(false);
        },

        error: err => {
          console.error(
            'Unable to load Daily stories:',
            err
          );

          this.storiesLoading.set(false);
        }
      });
  }

  joinDaily(
    sessionId: number,
    request: JoinDailyRequest
  ): Observable<unknown> {
    return this.http.post(
      `${this.API}/${sessionId}/participants`,
      request
    );
  }

  leaveDaily(
    sessionId: number,
    participantId: number
  ): Observable<unknown> {
    return this.http.post(
      `${this.API}/${sessionId}/participants/${participantId}/leave`,
      {}
    );
  }

  loadReservations(sessionId: number): void {
    if (!sessionId) {
      return;
    }

    this.reservationsLoading.set(true);
    this.reservationsError.set(null);

    this.http
      .get<DailyStoryReservation[]>(
        `${this.API}/${sessionId}/reservations`
      )
      .subscribe({
        next: reservations => {
          this.reservations.set(reservations);
          this.reservationsLoading.set(false);
        },

        error: err => {
          console.error(
            'Unable to load Daily reservations:',
            err
          );

          this.reservationsError.set(
            'Impossible de charger les réservations.'
          );

          this.reservationsLoading.set(false);
        }
      });
  }

  reserveStory(
    sessionId: number,
    request: DailyStoryReservationRequest
  ): Observable<DailyStoryReservation> {
    return this.http.post<DailyStoryReservation>(
      `${this.API}/${sessionId}/reservations`,
      request
    );
  }

  releaseStory(
    sessionId: number,
    request: DailyStoryReservationRequest
  ): Observable<unknown> {
    return this.http.request(
      'DELETE',
      `${this.API}/${sessionId}/reservations`,
      {
        body: request
      }
    );
  }

  submitDaily(
    sessionId: number,
    request: DailySubmissionRequest
  ): Observable<unknown> {
    return this.http.post(
      `${this.API}/${sessionId}/submissions`,
      request
    );
  }

  addContent(
    sessionId: number,
    request: AddDailyContentRequest
  ): Observable<unknown> {
    return this.http.post(
      `${this.API}/${sessionId}/contents`,
      request
    );
  }

  updateContent(
    sessionId: number,
    dailyContentId: number,
    request: UpdateDailyContentRequest
  ): Observable<unknown> {
    return this.http.put(
      `${this.API}/${sessionId}/contents/${dailyContentId}`,
      request
    );
  }

  deleteContent(
    sessionId: number,
    dailyContentId: number
  ): Observable<unknown> {
    return this.http.delete(
      `${this.API}/${sessionId}/contents/${dailyContentId}`
    );
  }

  changeStatus(
    sessionId: number,
    request: ChangeDailyStatusRequest
  ): Observable<unknown> {
    return this.http.patch(
      `${this.API}/${sessionId}/status`,
      request
    ).pipe(
      tap(() => {
        this.clearActiveDaily(sessionId);

        const workspaceId = this.activeDailyWorkspaceId;

        if (workspaceId !== null) {
          this.loadActiveDaily(workspaceId);
        }

        if (this.meeting()?.session.sessionId === sessionId) {
          this.loadMeeting(sessionId);
        }
      })
    );
  }

  upsertReservation(
    reservation: DailyStoryReservation
  ): void {
    this.reservations.update(current => {
      const filtered = current.filter(
        item =>
          item.sprintUserStoryId !==
          reservation.sprintUserStoryId
      );

      return [
        ...filtered,
        reservation
      ];
    });
  }

  removeReservation(
    sprintUserStoryId: number
  ): void {
    this.reservations.update(current =>
      current.filter(
        item =>
          item.sprintUserStoryId !== sprintUserStoryId
      )
    );
  }

  clearReservations(): void {
    this.reservations.set([]);
    this.reservationsError.set(null);
    this.reservationsLoading.set(false);
  }
}