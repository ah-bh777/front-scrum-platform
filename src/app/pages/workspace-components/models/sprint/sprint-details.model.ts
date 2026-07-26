import { Poker } from './poker.model';
import { Retro } from './retro.model';
import { Daily } from './daily.model';

export interface SprintUserStory {

  sprintUserStoryId: number;

  estimationFinale: number | null;

  commitA: string;

  statut: string;

  termineA: string | null;

  userStoryId: number;

  titre: string;

  description: string;

  priorite: string;

  storyPoints: number;

  creeA: string;
}

export interface SprintDetails {

  sprintId: number;

  titre: string;

  objectif: string;

  commenceDe: string;

  termineA: string;

  capaciteMax: number;

  creeA: string;

  poker: Poker | null;

  retro: Retro | null;

  dailies: Daily[];

  userStories: SprintUserStory[];
}