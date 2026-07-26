export interface SprintPreviewStory {

  sprintUserStoryId: number;

  titre: string;

  storyPoints: number;

  statut: string;

}

export interface SprintSummary {

  sprintId: number;

  titre: string;

  objectif: string;

  commenceDe: string;

  termineA: string;

  statut: string;

  completedStories: number;

  totalStories: number;

  completedStoryPoints: number;

  totalStoryPoints: number;

  progress: number;

  capacite: number;

  previewStories: SprintPreviewStory[];

}