export interface SprintDashboardCeremony {
  sessionId: number;
  statut: string;
  commenceA: string | null;
  termineA: string | null;
}

export interface SprintDashboardUserStory {
  sprintUserStoryId: number;
  userStoryId: number;
  titre: string;
  description: string | null;
  priorite: string;
  storyPoints: number | null;
  estimationFinale: number | null;
  planningStatus: string;
  executionStatus: string;
  commitA: string | null;
  termineA: string | null;
  assigneeId: number | null;
  assigneeNom: string | null;
  assigneePrenom: string | null;
}

export interface SprintDashboard {
  sprintId: number;
  espaceId: number;
  workspaceName: string;
  titre: string;
  objectif: string | null;
  dureeJours: number | null;
  statut: string;
  commenceDe: string | null;
  termineA: string | null;
  capaciteMax: number | null;
  creeA: string | null;
  poker: SprintDashboardCeremony | null;
  retro: SprintDashboardCeremony | null;
  dailies: SprintDashboardCeremony[];
  userStories: SprintDashboardUserStory[];
  completedStories: number;
  totalStories: number;
  completedStoryPoints: number;
  totalStoryPoints: number;
  progress: number;
}