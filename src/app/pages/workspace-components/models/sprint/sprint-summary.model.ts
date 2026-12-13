export interface SprintPreviewStory {
  sprintUserStoryId: number;
  issueKey: string | null;
  titre: string;
  storyPoints: number | null;
  estimationFinale: number | null;
  planningStatus: string;
  executionStatus: string;
  assigneeName: string | null;
}

export interface SprintSummary {
  sprintId: number;
  titre: string;
  objectif: string | null;
  dureeJours: number | null;
  commenceDe: string | null;
  termineA: string | null;
  statut: string;
  totalStories: number;
  totalStoryPoints: number;
  capacite: number | null;
  capaciteRestante: number | null;
  previewStories: SprintPreviewStory[];
}