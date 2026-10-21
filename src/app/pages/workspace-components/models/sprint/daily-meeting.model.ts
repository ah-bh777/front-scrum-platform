
// ============================================================
// DAILY SCRUM — CONTENT TYPES
// Must match Spring Boot TypeDailyContent exactly.
// ============================================================

export type DailyContentType =
  | 'A_FAIRE'
  | 'EN_COURS'
  | 'TERMINEE'
  | 'BLOCKAGE'
  | 'A_TESTER';


// ============================================================
// DAILY MEETING SESSION
// ============================================================

export interface DailyMeetingSession {
  sessionId: number;
  titre: string;
  typeSession: string;
  statut: string;
  dateDebut: string;
  dateFin: string | null;
}


// ============================================================
// WORKSPACE
// ============================================================

export interface DailyMeetingWorkspace {
  espaceId: number;
  nom: string;
}


// ============================================================
// SPRINT
// ============================================================

export interface DailyMeetingSprint {
  sprintId: number;
  nom: string;
}


// ============================================================
// PARTICIPANT
//
// submitted is authoritative backend state.
// Do not calculate it from the number of contributions.
//
// The participants array contains active participants.
// Historical contribution authors are preserved separately
// through DailyMeetingContent.participantPseudo.
// ============================================================

export interface DailyMeetingParticipant {
  participantId: number;
  utilisateurId: number | null;
  pseudo: string;
  roleSession: string;
  submitted: boolean;
  submittedAt: string | null;
}


// ============================================================
// DAILY CONTENT
//
// participantPseudo:
// Preserves the author's name even after they leave the Daily.
//
// Story fields:
// Nullable because a contribution may be submitted without
// selecting a User Story.
//
// createdAt:
// Nullable to remain compatible with the backend DTO.
// ============================================================

export interface DailyMeetingContent {
  dailyContentId: number;

  participantId: number;
  participantPseudo: string | null;

  sprintUserStoryId: number | null;
  userStoryId: number | null;
  userStoryTitre: string | null;

  type: DailyContentType;
  description: string;
  createdAt: string | null;
}


// ============================================================
// DAILY MEETING — COMPLETE SNAPSHOT
//
// GET /api/daily/{sessionId}
//
// participants:
// Currently active participants.
//
// contents:
// All persisted contributions, including contributions from
// participants who have left the meeting.
// ============================================================

export interface DailyMeeting {
  session: DailyMeetingSession;
  workspace: DailyMeetingWorkspace;
  sprint: DailyMeetingSprint;

  participants: DailyMeetingParticipant[];
  contents: DailyMeetingContent[];
}


// ============================================================
// SPRINT USER STORY OPTION
//
// GET /api/daily/sprints/{sprintId}/stories
// ============================================================

export interface DailyStoryOption {
  sprintUserStoryId: number;
  userStoryId: number;
  titre: string;
  description: string;
  priorite: string;
  storyPoints: number;
  etatExecution: string;
}


// ============================================================
// JOIN DAILY
//
// POST /api/daily/{sessionId}/participants
// ============================================================

export interface JoinDailyRequest {
  utilisateurId: number;
  pseudo: string;
  roleSession: string;
}


// ============================================================
// LEGACY CONTENT REQUESTS
//
// Kept for compatibility with existing Angular services.
//
// The Daily page uses atomic submissions instead of these
// endpoints for creating contribution drafts.
//
// Existing contributions can be edited using PUT.
// ============================================================

export interface AddDailyContentRequest {
  participantSessionId: number;
  sprintUserStoryId: number;
  type: DailyContentType;
  description: string;
  utilisateurId: number;
}


// ============================================================
// UPDATE PERSISTED CONTRIBUTION
//
// PUT /api/daily/{sessionId}/contents/{dailyContentId}
//
// updateStory semantics:
//
// false / omitted + null / omitted:
//   Keep the existing Story.
//
// true + null:
//   Remove the existing Story.
//
// true + Story ID:
//   Associate the selected Story.
//
// omitted + Story ID:
//   Associate the selected Story.
//
// A Story reservation is required when selecting a Story.
// No Story reservation is required for a null target.
// ============================================================

export interface UpdateDailyContentRequest {
  utilisateurId: number;

  sprintUserStoryId?: number | null;

  updateStory?: boolean;

  type?: DailyContentType;

  description?: string;
}


// ============================================================
// CHANGE DAILY STATUS
// ============================================================

export interface ChangeDailyStatusRequest {
  statut: string;
}


// ============================================================
// STORY RESERVATION REQUEST
//
// POST   /api/daily/{sessionId}/reservations
// DELETE /api/daily/{sessionId}/reservations
//
// Reservations are required only when a contribution
// references a User Story.
//
// A null Story ID must never be sent to these endpoints.
// ============================================================

export interface DailyStoryReservationRequest {
  utilisateurId: number;
  participantSessionId: number;
  sprintUserStoryId: number;
}


// ============================================================
// STORY RESERVATION RESPONSE
//
// Returned by reservation endpoints and WebSocket events.
// ============================================================

export interface DailyStoryReservation {
  reservationId: number;
  sessionId: number;
  sprintUserStoryId: number;
  participantSessionId: number;
  utilisateurId: number | null;
  reservedAt: string;
  expiresAt: string;
}


// ============================================================
// ATOMIC SUBMISSION CONTENT
//
// A contribution may reference a reserved User Story,
// or it may have no Story association.
//
// Tagged contribution:
// sprintUserStoryId = number
// A valid reservation is required.
//
// Untagged contribution:
// sprintUserStoryId = null
// No reservation is required.
//
// Both formats may appear in the same submission.
// ============================================================

export interface DailySubmissionContent {
  sprintUserStoryId: number | null;
  type: DailyContentType;
  description: string;
}


// ============================================================
// ATOMIC SUBMISSION REQUEST
//
// POST /api/daily/{sessionId}/submissions
//
// One request contains all contributions.
//
// The backend validates and saves them atomically.
// ============================================================

export interface DailySubmissionRequest {
  utilisateurId: number;
  participantSessionId: number;
  contents: DailySubmissionContent[];
}


// ============================================================
// WEBSOCKET EVENTS
//
// /topic/daily/{sessionId}
//
// CONTENT_ADDED and CONTENT_UPDATED use DailyMeetingContent,
// including participantPseudo and nullable Story fields.
//
// CONTENT_DELETED removes only the matching contribution.
//
// PARTICIPANT_LEFT must not remove historical contributions.
// ============================================================

export type DailyEventType =
  | 'DAILY_CREATED'
  | 'PARTICIPANT_JOINED'
  | 'PARTICIPANT_LEFT'
  | 'STORY_RESERVED'
  | 'STORY_RELEASED'
  | 'STORY_RESERVATION_EXPIRED'
  | 'CONTENT_ADDED'
  | 'CONTENT_UPDATED'
  | 'CONTENT_DELETED'
  | 'SUBMISSION_COMPLETED'
  | 'SESSION_STATUS_CHANGED';


export interface DailyWebSocketEvent {
  event: DailyEventType;
  sessionId: number;

  // Events carry only the relevant payload.
  content?: DailyMeetingContent | null;
  participant?: DailyMeetingParticipant | null;
  session?: DailyMeetingSession | null;
  reservation?: DailyStoryReservation | null;
}
