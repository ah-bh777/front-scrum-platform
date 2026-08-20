export interface SprintActionItemsResponse {
  sprintId: number;
  actionItems: ActionItem[];
  blockages: Blockage[];
}


export interface ActionItem {

  id: number;

  titre: string;

  description?: string | null;

  echeance?: string | null;

  status: string;

  creeA: string;

  createur?: ActionItemUser | null;

  assigneA?: ActionItemUser | null;

  session?: ActionItemSession | null;

  notifications?: ActionItemNotification[];

}


export interface ActionItemUser {

  id: number;

  nom: string;

  prenom: string;

  email: string;

}


export interface ActionItemSession {

  id: number;

  commenceA: string;

  termineA?: string | null;

  status: string;

}


export interface ActionItemNotification {

  id: number;

  description: string;

  envoyeA: string;

  luA?: string | null;

}


export interface Blockage {

  dailyId: number;

  contenu: string;

  typeContenu: 'BLOCKAGE';

  creeA: string;

  participant?: {

    participantId: number;

    pseudo?: string | null;

    roleSession?: string | null;

  } | null;

  utilisateur?: {

    utilisateurId: number;

    nom?: string | null;

    prenom?: string | null;

    email?: string | null;

  } | null;

  userStory?: {

    sprintUserStoryId: number;

    titre: string;

    description?: string | null;

    priorite?: string | null;

    storyPoints?: number | null;

    statut?: string | null;

    retenue?: boolean | null;

    estimationFinale?: number | null;

  } | null;

}