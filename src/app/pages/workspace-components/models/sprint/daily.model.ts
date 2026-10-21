export interface Daily {
  sessionId: number;
  statut: string;
  commenceA: string;
  termineA: string | null;
}

export interface DailyParticipant {
  participantId: number;
  pseudo: string;
  roleSession: string;
}

export interface DailyUser {
  utilisateurId: number;
  nom: string;
  prenom: string;
  email: string;
}

export type EtatExecution =
  | 'A_FAIRE'
  | 'EN_COURS'
  | 'A_TESTER'
  | 'TERMINEE'
  | 'BLOCKAGE';

export interface DailyUserStory {
  sprintUserStoryId: number;
  titre: string;
  description: string;
  priorite: string;
  storyPoints: number;
  statut: string;
  etatExecution: EtatExecution;
  retenue: boolean | null;
  estimationFinale: number | null;
}

export interface DailyContent {
  dailyId: number;
  contenu: string;
  typeContenu: string;
  creeA: string;

  participant: DailyParticipant;
  utilisateur: DailyUser;

  userStory: DailyUserStory | null;

  // Available even when the complete User Story is absent.
  userStoryTitre?: string | null;
}

export interface DailyOption {
  fonctionnaliteId: number;
  code: string;
  nom: string;
  valeur: string;
}

export interface DailySession {
  sessionId: number;
  commenceA: string;
  termineA: string | null;
  statut: string;

  sprintId: number;
  sprintTitre: string;

  options: DailyOption[];
  dailyContents: DailyContent[];
}