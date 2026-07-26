import { SprintSummary } from './sprint/sprint-summary.model';

export interface WorkspaceMember {

  utilisateurId: number;

  nom: string;

  prenom: string;

  role: string;
}

export interface ProductBacklogItem {

  id: number;

  titre: string;

  priorite: string;

  storyPoints: number;
}

export interface WorkspaceDashboard {

  espaceId: number;

  nom: string;

  nomEquipe: string;

  capacite: number;

  estActive: boolean;

  membres: WorkspaceMember[];

  productBacklog: ProductBacklogItem[];

  sprints: SprintSummary[];
}