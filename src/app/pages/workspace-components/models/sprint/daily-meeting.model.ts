
export type DailyContentType =
  | 'A_FAIRE'
  | 'EN_COURS'
  | 'TERMINEE'
  | 'BLOCKAGE'
  | 'A_TESTER';

export interface DailyMeetingSession {
  sessionId: number;
  titre: string;
  typeSession: string;
  statut: string;
  dateDebut: string;
  dateFin: string | null;
}

export interface DailyMeetingWorkspace {
  espaceId: number;
  nom: string;
}

export interface DailyMeetingSprint {
  sprintId: number;
  nom: string;
}

export interface DailyMeetingParticipant {
  participantId: number;
  utilisateurId: number | null;
  pseudo: string;
  roleSession: string;
  submitted: boolean;
  submittedAt: string | null;
}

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

export interface DailyMeeting {
  session: DailyMeetingSession;
  workspace: DailyMeetingWorkspace;
  sprint: DailyMeetingSprint;
  participants: DailyMeetingParticipant[];
  contents: DailyMeetingContent[];
}

export interface DailyStoryOption {
  sprintUserStoryId: number;
  userStoryId: number;
  titre: string;
  description: string;
  priorite: string;
  storyPoints: number;
  etatExecution: string;
}

export interface JoinDailyRequest {
  pseudo: string;
  roleSession: string;
}

export interface AddDailyContentRequest {
  participantSessionId: number;
  sprintUserStoryId: number;
  type: DailyContentType;
  description: string;
}

export interface UpdateDailyContentRequest {
  sprintUserStoryId?: number | null;
  updateStory?: boolean;
  type?: DailyContentType;
  description?: string;
}

export interface ChangeDailyStatusRequest {
  statut: string;
}

export interface DailyStoryReservationRequest {
  participantSessionId: number;
  sprintUserStoryId: number;
}

export interface DailyStoryReservation {
  reservationId: number;
  sessionId: number;
  sprintUserStoryId: number;
  participantSessionId: number;
  utilisateurId: number | null;
  reservedAt: string;
  expiresAt: string;
}

export interface DailySubmissionContent {
  sprintUserStoryId: number | null;
  type: DailyContentType;
  description: string;
}

export interface DailySubmissionRequest {
  participantSessionId: number;
  contents: DailySubmissionContent[];
}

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
  content?: DailyMeetingContent | null;
  participant?: DailyMeetingParticipant | null;
  session?: DailyMeetingSession | null;
  reservation?: DailyStoryReservation | null;
}
