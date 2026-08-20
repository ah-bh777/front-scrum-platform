// =====================================================
// CEREMONY
// =====================================================

export interface SprintDashboardCeremony {

  sessionId: number;

  statut: string;

  commenceA: string | null;

  termineA: string | null;
}


// =====================================================
// USER STORY
// =====================================================

export interface SprintDashboardUserStory {

  sprintUserStoryId: number;

  userStoryId: number;

  titre: string;

  description: string | null;

  priorite: string;

  storyPoints: number;

  estimationFinale: number | null;

  planningStatus: string;

  executionStatus: string;

  commitA: string | null;

  termineA: string | null;

  assigneeId: number | null;

  assigneeNom: string | null;

  assigneePrenom: string | null;
}


// =====================================================
// SPRINT DASHBOARD
// =====================================================

export interface SprintDashboard {

  sprintId: number;

  espaceId: number;

  workspaceName: string;

  titre: string;

  objectif: string;

  commenceDe: string | null;

  termineA: string | null;

  capaciteMax: number;

  creeA: string | null;


  // ===================================================
  // CEREMONIES
  // ===================================================

  poker: SprintDashboardCeremony | null;

  retro: SprintDashboardCeremony | null;

  dailies: SprintDashboardCeremony[];


  // ===================================================
  // USER STORIES
  // ===================================================

  userStories: SprintDashboardUserStory[];


  // ===================================================
  // STATISTICS
  // ===================================================

  completedStories: number;

  totalStories: number;

  completedStoryPoints: number;

  totalStoryPoints: number;

  progress: number;
}