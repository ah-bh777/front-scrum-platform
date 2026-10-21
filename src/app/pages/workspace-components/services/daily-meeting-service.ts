
import {
  Injectable,
  inject,
  signal
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';

import {
  Observable
} from 'rxjs';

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

  private readonly API =
    'http://localhost:8080/api/daily';


  // ============================================================
  // STATE
  // ============================================================

  readonly meeting =
    signal<DailyMeeting | null>(null);

  readonly activeDaily =
    signal<DailyMeeting | null>(null);

  readonly loading =
    signal(false);

  readonly activeDailyLoading =
    signal(false);

  readonly stories =
    signal<DailyStoryOption[]>([]);

  readonly storiesLoading =
    signal(false);

  readonly error =
    signal<string | null>(null);


  // ============================================================
  // NEW — RESERVATION STATE
  //
  // Contains the current reservations for the opened Daily.
  //
  // IMPORTANT:
  // Do not remove a reservation simply because expiresAt
  // has passed. Submitted participants retain their stories.
  // ============================================================

  readonly reservations =
    signal<DailyStoryReservation[]>([]);

  readonly reservationsLoading =
    signal(false);

  readonly reservationsError =
    signal<string | null>(null);


  // ============================================================
  // NEW — SUBMISSION STATE
  // ============================================================

  readonly submitting =
    signal(false);


  // ============================================================
  // CREATE DAILY
  //
  // POST /api/daily/workspaces/{espaceId}/sprints/{sprintId}
  // ============================================================

  createDaily(
    espaceId: number,
    sprintId: number,
    utilisateurId: number,
    titre: string
  ): Observable<DailyMeeting> {

    return this.http.post<DailyMeeting>(
      `${this.API}/workspaces/${espaceId}/sprints/${sprintId}`,
      {
        titre
      },
      {
        params: {
          utilisateurId
        }
      }
    );
  }


  // ============================================================
  // GET ACTIVE DAILY
  //
  // GET /api/daily/workspaces/{espaceId}/active
  // ============================================================

  loadActiveDaily(
    espaceId: number
  ): void {

    if (!espaceId) {
      return;
    }

    this.activeDailyLoading.set(true);

    this.http
      .get<DailyMeeting>(
        `${this.API}/workspaces/${espaceId}/active`
      )
      .subscribe({

        next: daily => {

          this.activeDaily.set(daily);

          this.activeDailyLoading.set(false);
        },

        error: err => {

          if (err.status === 404) {

            this.activeDaily.set(null);

            this.activeDailyLoading.set(false);

            return;
          }

          console.error(
            'Unable to load active Daily:',
            err
          );

          this.activeDailyLoading.set(false);
        }
      });
  }


  // ============================================================
  // GET DAILY MEETING
  //
  // GET /api/daily/{sessionId}
  // ============================================================

  loadMeeting(
    sessionId: number
  ): void {

    if (!sessionId) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.http
      .get<DailyMeeting>(
        `${this.API}/${sessionId}`
      )
      .subscribe({

        next: meeting => {

          this.meeting.set(meeting);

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


  // ============================================================
  // GET SPRINT STORIES
  //
  // GET /api/daily/sprints/{sprintId}/stories
  //
  // NOTE:
  // This endpoint returns story options, not reservations.
  // ============================================================

  loadStories(
    sprintId: number
  ): void {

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


  // ============================================================
  // JOIN DAILY
  //
  // POST /api/daily/{sessionId}/participants
  // ============================================================

  joinDaily(
    sessionId: number,
    request: JoinDailyRequest
  ): Observable<unknown> {

    return this.http.post(
      `${this.API}/${sessionId}/participants`,
      request
    );
  }


  // ============================================================
  // LEAVE DAILY
  //
  // POST /api/daily/{sessionId}/participants/{participantId}/leave
  // ============================================================

  leaveDaily(
    sessionId: number,
    participantId: number
  ): Observable<unknown> {

    return this.http.post(
      `${this.API}/${sessionId}/participants/${participantId}/leave`,
      {}
    );
  }


  // ============================================================
  // NEW — GET ALL DAILY RESERVATIONS
  //
  // GET /api/daily/{sessionId}/reservations
  //
  // Called:
  // 1. On initial Daily load
  // 2. After WebSocket reconnection
  // 3. After a reservation conflict, if needed
  // ============================================================

  loadReservations(
    sessionId: number
  ): void {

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


  // ============================================================
  // NEW — RESERVE A USER STORY
  //
  // POST /api/daily/{sessionId}/reservations
  //
  // The backend guarantees exclusive reservation.
  // HTTP 409 means another participant owns the story.
  //
  // IMPORTANT:
  // The component subscribes to this Observable.
  // ============================================================

  reserveStory(
    sessionId: number,
    request: DailyStoryReservationRequest
  ): Observable<DailyStoryReservation> {

    return this.http.post<DailyStoryReservation>(
      `${this.API}/${sessionId}/reservations`,
      request
    );
  }


  // ============================================================
  // NEW — RELEASE A USER STORY
  //
  // DELETE /api/daily/{sessionId}/reservations
  //
  // IMPORTANT:
  // Angular HttpClient.delete supports a JSON request body.
  // ============================================================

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


  // ============================================================
  // NEW — ATOMIC DAILY SUBMISSION
  //
  // POST /api/daily/{sessionId}/submissions
  //
  // All drafts are submitted in ONE HTTP request.
  //
  // Backend:
  // - validates reservations
  // - saves all contributions atomically
  // - marks participant as submitted
  // - broadcasts CONTENT_ADDED
  // - broadcasts SUBMISSION_COMPLETED
  //
  // IMPORTANT:
  // Do not clear local drafts here.
  // The component clears them only after HTTP success.
  // ============================================================

  submitDaily(
    sessionId: number,
    request: DailySubmissionRequest
  ): Observable<unknown> {

    return this.http.post(
      `${this.API}/${sessionId}/submissions`,
      request
    );
  }


  // ============================================================
  // LEGACY — ADD CONTENT
  //
  // POST /api/daily/{sessionId}/contents
  //
  // Retained for compatibility.
  // Do not use for new Daily contribution drafts.
  // ============================================================

  addContent(
    sessionId: number,
    request: AddDailyContentRequest
  ): Observable<unknown> {

    return this.http.post(
      `${this.API}/${sessionId}/contents`,
      request
    );
  }


  // ============================================================
  // LEGACY — UPDATE CONTENT
  //
  // PUT /api/daily/{sessionId}/contents/{dailyContentId}
  // ============================================================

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


  // ============================================================
  // LEGACY — DELETE CONTENT
  //
  // DELETE /api/daily/{sessionId}/contents/{dailyContentId}
  // ============================================================

  deleteContent(
    sessionId: number,
    dailyContentId: number,
    utilisateurId: number
  ): Observable<unknown> {

    return this.http.delete(
      `${this.API}/${sessionId}/contents/${dailyContentId}`,
      {
        params: {
          utilisateurId
        }
      }
    );
  }


  // ============================================================
  // CHANGE SESSION STATUS
  //
  // PATCH /api/daily/{sessionId}/status
  // ============================================================

  changeStatus(
    sessionId: number,
    utilisateurId: number,
    request: ChangeDailyStatusRequest
  ): Observable<unknown> {

    return this.http.patch(
      `${this.API}/${sessionId}/status`,
      request,
      {
        params: {
          utilisateurId
        }
      }
    );
  }


  // ============================================================
  // NEW — UPSERT RESERVATION
  //
  // Used by the component after:
  // - successful reserveStory()
  // - STORY_RESERVED WebSocket event
  //
  // Prevents duplicate reservations.
  // ============================================================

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


  // ============================================================
  // NEW — REMOVE RESERVATION
  //
  // Used after:
  // - successful releaseStory()
  // - STORY_RELEASED WebSocket event
  // ============================================================

  removeReservation(
    sprintUserStoryId: number
  ): void {

    this.reservations.update(current =>
      current.filter(
        item =>
          item.sprintUserStoryId !==
          sprintUserStoryId
      )
    );
  }


  // ============================================================
  // NEW — RESET RESERVATION STATE
  //
  // Called when leaving the Daily page or changing sessions.
  // Does NOT release reservations on the backend.
  // ============================================================

  clearReservations(): void {

    this.reservations.set([]);

    this.reservationsError.set(null);

    this.reservationsLoading.set(false);
  }

}
