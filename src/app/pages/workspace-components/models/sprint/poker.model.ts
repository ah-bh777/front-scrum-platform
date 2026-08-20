export interface Poker {
  sessionId: number;
  statut: string;
  commenceA: string;
  termineA: string;
}

export interface PokerOption {
  fonctionnaliteId: number;
  code: string;
  nom: string;
  valeur: string;
}

export interface PokerVote {
  voteId: number;
  valeur: number;
  statut: string;
  creeA: string;
  participantId: number;
  pseudo: string;
  roleSession: string;
  utilisateurId: number;
  nom: string;
  prenom: string;
}

export interface PokerRound {
  tourId: number;
  numeroTour: number;
  revele: boolean;
  valeurFinale: number | null;
  votes: PokerVote[];
}

export interface PokerUserStory {
  sprintUserStoryId: number;
  userStoryId: number;
  titre: string;
  description: string;
  priorite: string;
  storyPoints: number;
  estimationFinale: number | null;
  retenue: number | null;
  statut: string;
}

export interface PokerSelection {
  selectionId: number;
  selectionneA: string;
  sprintUserStory: PokerUserStory;
  tours: PokerRound[];
}

export interface PokerSession {
  sessionId: number;
  commenceA: string;
  termineA: string;
  statut: string;
  sprintId: number;
  sprintTitre: string;
  options: PokerOption[];
  selections: PokerSelection[];
}