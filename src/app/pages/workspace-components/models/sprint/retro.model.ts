export interface Retro {
  sessionId: number;
  statut: string;
  commenceA: string;
  termineA: string;
}


export interface RetroResponse {
  sessionId: number;
  commenceA: string;
  termineA: string | null;
  statut: string;

  sprintId: number;
  sprintTitre: string;

  etatRetro: RetroState | null;

  groupes: RetroGroup[];

  options: RetroOption[];

  actionItems: RetroActionItem[];
}


export interface RetroState {
  etatRetroId: number;
  phaseActuelle: string;
  typeTemplate: string;
  commenceA: string;
  termineA: string | null;
}


export interface RetroGroup {
  groupeId: number;
  label: string;
  notes: RetroNote[];
}


export interface RetroNote {
  noteId: number;
  contenu: string;
  typeColonne: string;
  creeA: string;

  auteur: RetroUser;

  nombreVotes: number;

  votes: RetroVote[];
}


export interface RetroVote {
  voteId: number;
  creeA: string;

  participantId: number;
  pseudo: string;
  roleSession: string;

  utilisateurId: number;
  nom: string;
  prenom: string;
}


export interface RetroUser {
  utilisateurId: number;
  nom: string;
  prenom: string;
  email: string;
}


export interface RetroOption {
  fonctionnaliteId: number;
  code: string;
  nom: string;
  valeur: string;
}


export interface RetroActionItem {
  actionItemId: number;
  titre: string;
  description: string;
  statut: string;
  creeA: string;

  assigneAId: number;
  assigneANom: string;
  assigneAPrenom: string;

  createurId: number;
  createurNom: string;
  createurPrenom: string;
}
