import { Poker } from './poker.model';
import { Retro } from './retro.model';
import { Daily } from './daily.model';

export interface SprintUserStory {
  sprintUserStoryId: number;
  estimationFinale: number | null;
  commitA: string;
  statut?: string;
  planningStatus: string;
  executionStatus: string;
  termineA: string | null;
  userStoryId: number;
  titre: string;
  description: string;
  priorite: string;
  storyPoints: number | null;
  creeA: string;
}

export interface SprintDetails {
  sprintId: number;
  espaceId: number;
  workspaceName: string;
  titre: string;
  objectif: string | null;
  dureeJours: number | null;
  commenceDe: string | null;
  termineA: string | null;
  statut: string;
  capaciteMax: number | null;
  capaciteRestante: number | null;
  totalStoryPoints: number;
  totalStories: number;
  completedStories: number;
  completedStoryPoints: number;
  progress: number;
  creeA: string;
  pokers: Poker[];
  retros: Retro[];
  dailies: Daily[];
  userStories: SprintUserStory[];
}

export interface SprintUpdateRequest {
  titre?: string | null;
  objectif?: string | null;
  dureeJours?: number;
  userStoryIdsToAdd?: number[];
  sprintUserStoryIdsToRetire?: number[];
  sprintUserStoryIdsToRestore?: number[];
}