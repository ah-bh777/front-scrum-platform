export interface AppNotification {
  notificationId: number;
  description: string;
  envoyeA: string;
  luA: string | null;

  invitationId: number | null;
  actionItemId: number | null;

  sprintId?: number | null;
  sessionId?: number | null;
  espaceId?: number | null;

  titre?: string | null;
  actionDescription?: string | null;
  echeance?: string | null;
  status?: string | null;
  creeA?: string | null;

  assigneAId?: number | null;
  assigneANom?: string | null;
  assigneAPrenom?: string | null;
  assigneAEmail?: string | null;

  createurId?: number | null;
  createurNom?: string | null;
  createurPrenom?: string | null;
  createurEmail?: string | null;

  commencerA?: string | null;
  termineA?: string | null;
  statusSession?: string | null;
}

export interface NotificationEventDTO {
  notificationId: number;
  description: string;
  envoyeA: string;
  luA: string | null;
  invitationId: number | null;
  actionItemId: number | null;
  sprintId?: number | null;
  sessionId?: number | null;
  espaceId?: number | null;
}

export type NotificationType =
  | 'INVITATION'
  | 'ACTION_ITEM'
  | 'DAILY'
  | 'SPRINT'
  | 'GENERIC';

export interface WorkspaceInvitation {
  invitationId: number;
  espaceId: number;
  inviteId: number;
  email: string;
  role: 'MEMBRE' | 'PRODUCT_OWNER';
  statut: string;
  expireA: string;
}