export interface SprintSummary {
  sprintId: number;
  titre: string;
  objectif: string;
  commenceDe: string;
  termineA: string;

  statut: string;

  completedStories: number;
  totalStories: number;
  progress: number;
}