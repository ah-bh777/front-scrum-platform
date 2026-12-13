export interface UserProfile {
  utilisateur: UtilisateurProfile;
  appartenances: AppartenanceProfile[];
  invitations: InvitationProfile[];
  actionItems: ActionItemProfile[];
  sessions: SessionProfile[];
  notifications: NotificationProfile[];
}

export interface UtilisateurProfile {
  utilisateurId: number;
  nom: string;
  prenom: string;
  email: string;
}

export interface AppartenanceProfile {
  espaceId: number;
  workspaceName: string;
  role: string;
  rejointA: string;
  estActive: boolean;
}

export interface InvitationProfile {
  invitationId: number;
  espaceId: number;
  workspaceName: string;
  role: string;
  statut: string;
  expireA: string;
  estValide: boolean;
}

export interface ActionItemProfile {
  actionItemId: number;
  titre: string;
  description: string;
  statut: string;
  workspaceId: number;
  workspaceName: string;
  sprintId: number;
  sprintTitre: string;
  sessionId: number;
  creeA: string;
  echeance: string;
  termineA: string | null;
}

export interface SessionProfile {
  sessionId: number;
  type: string;
  titre: string;
  statut: string;
  workspaceId: number;
  workspaceName: string;
  sprintId: number;
  sprintTitre: string;
  commenceA: string;
  termineA: string | null;
  roleSession: string;
  pseudo: string;
  briefing: SessionBriefing;
}

export interface SessionBriefing {
  participants: number | null;
  storiesEstimated: number | null;
  rounds: number | null;
  totalStoryPoints: number | null;
  groups: number | null;
  notes: number | null;
  votes: number | null;
  actionItemsCreated: number | null;
  updates: number | null;
  blockers: number | null;
}

export interface NotificationProfile {
  notificationId: number;
  description: string;
  lue: boolean;
  envoyeA: string;
  luA: string | null;
  actionItemId: number | null;
}

export interface PersonalProfile {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  creeA: string;
}

export interface PersonalProfile {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  creeA: string;
}

export interface UpdateMyProfileRequest {
  nom?: string | null;
  prenom?: string | null;
  telephone?: string | null;
}

export interface CurrentUserDTO {
  id: number;
  nom: string;
  prenom: string;
  email: string;
}