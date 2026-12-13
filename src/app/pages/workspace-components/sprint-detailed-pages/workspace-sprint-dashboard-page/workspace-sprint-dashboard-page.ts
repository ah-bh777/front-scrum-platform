import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject
} from '@angular/core';

import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { SprintService } from '../../services/SprintService';

import {
  SprintDetails
} from '../../models/sprint/sprint-details.model';

@Component({
  selector: 'app-workspace-sprint-dashboard-page',
  standalone: true,
  imports: [
    DatePipe,
    MatIconModule
  ],
  templateUrl: './workspace-sprint-dashboard-page.html',
  styleUrl: './workspace-sprint-dashboard-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceSprintDashboardPage {

  readonly sprintService = inject(SprintService);

  readonly sprint = computed<SprintDetails | null>(() =>
    this.sprintService.sprint()
  );

  readonly loading = computed(() =>
    this.sprintService.loading()
  );

  readonly error = computed(() =>
    this.sprintService.error()
  );

  readonly sprintDuration = computed(() =>
    this.sprint()?.dureeJours ?? null
  );

  readonly hasConfiguredDuration = computed(() => {

    const duration = this.sprintDuration();

    return duration !== null &&
      Number.isSafeInteger(duration) &&
      duration >= 7;

  });

  readonly stories = computed(() =>
    this.sprint()?.userStories ?? []
  );

  readonly activeStories = computed(() =>
    this.stories().filter(
      story => story.planningStatus !== 'RETIREE'
    )
  );

  readonly estimatedStories = computed(() =>
    this.activeStories().filter(
      story => story.planningStatus === 'ESTIMEE'
    )
  );

  readonly totalStories = computed(() =>
    this.activeStories().length
  );

  readonly estimatedStoriesCount = computed(() =>
    this.estimatedStories().length
  );

  readonly unestimatedStoriesCount = computed(() =>
    this.totalStories() - this.estimatedStoriesCount()
  );

  readonly retiredStoriesCount = computed(() =>
    this.stories().filter(
      story => story.planningStatus === 'RETIREE'
    ).length
  );

  readonly estimationProgress = computed(() => {

    const total = this.totalStories();

    if (total === 0) {
      return 0;
    }

    return Math.round(
      this.estimatedStoriesCount() / total * 100
    );

  });

  readonly estimatedPoints = computed(() =>
    this.estimatedStories().reduce(
      (total, story) =>
        total + (story.estimationFinale ?? 0),
      0
    )
  );

  readonly totalStoryPoints = computed(() =>
    this.activeStories().reduce(
      (total, story) =>
        total + (story.estimationFinale ?? 0),
      0
    )
  );

  readonly sprintCapacity = computed(() =>
    this.sprint()?.capaciteMax ?? null
  );

  readonly isPlanned = computed(() =>
    this.sprint()?.statut === 'PLANIFIE'
  );

  readonly isActive = computed(() =>
    this.sprint()?.statut === 'ACTIF'
  );

  readonly isFinished = computed(() =>
    this.sprint()?.statut === 'TERMINE'
  );

  readonly isCancelled = computed(() =>
    this.sprint()?.statut === 'ANNULE'
  );

  readonly isReadOnly = computed(() =>
    this.isFinished() || this.isCancelled()
  );

  readonly isOverdue = computed(() => {

    const sprint = this.sprint();

    if (
      !sprint ||
      sprint.statut !== 'ACTIF' ||
      !sprint.termineA
    ) {
      return false;
    }

    const endDate = new Date(
      sprint.termineA
    ).getTime();

    return Number.isFinite(endDate) &&
      endDate < Date.now();

  });

  readonly estimationComplete = computed(() =>
    this.totalStories() > 0 &&
    this.unestimatedStoriesCount() === 0
  );

  readonly dailyCount = computed(() =>
    this.sprint()?.dailies?.length ?? 0
  );

  readonly pokers = computed(() =>
    this.sprint()?.pokers ?? []
  );

  readonly retros = computed(() =>
    this.sprint()?.retros ?? []
  );

  readonly pokerCount = computed(() =>
    this.pokers().length
  );

  readonly retroCount = computed(() =>
    this.retros().length
  );

  readonly latestPoker = computed(() =>
    this.getLatestCeremony(this.pokers())
  );

  readonly latestRetro = computed(() =>
    this.getLatestCeremony(this.retros())
  );

  private getLatestCeremony<T extends {
    sessionId: number;
    commenceA: string | null;
  }>(ceremonies: T[]): T | null {

    return [...ceremonies].sort((a, b) => {

      const dateA = a.commenceA
        ? new Date(a.commenceA).getTime()
        : 0;

      const dateB = b.commenceA
        ? new Date(b.commenceA).getTime()
        : 0;

      return dateB - dateA ||
        b.sessionId - a.sessionId;

    })[0] ?? null;

  }

  getSprintStatusLabel(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'PLANIFIE':
        return 'Planifié';

      case 'ACTIF':
        return 'En cours';

      case 'TERMINE':
        return 'Terminé';

      case 'ANNULE':
        return 'Annulé';

      default:
        return status ?? 'Non défini';

    }

  }

  getSprintStatusClass(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'PLANIFIE':
        return 'status-planned';

      case 'ACTIF':
        return 'status-active';

      case 'TERMINE':
        return 'status-finished';

      case 'ANNULE':
        return 'status-cancelled';

      default:
        return 'status-default';

    }

  }

  getPlanningStatusLabel(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'ESTIMEE':
        return 'Estimée';

      case 'SELECTIONNEE':
        return 'À estimer';

      case 'RETIREE':
        return 'Retirée';

      default:
        return status ?? 'Non défini';

    }

  }

  getPlanningStatusIcon(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'ESTIMEE':
        return 'check_circle';

      case 'SELECTIONNEE':
        return 'schedule';

      case 'RETIREE':
        return 'remove_circle_outline';

      default:
        return 'help_outline';

    }

  }

  getPlanningStatusClass(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'ESTIMEE':
        return 'planning-estimated';

      case 'SELECTIONNEE':
        return 'planning-pending';

      case 'RETIREE':
        return 'planning-retired';

      default:
        return 'planning-default';

    }

  }

  getCeremonyStatusLabel(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'ACTIVE':
        return 'En cours';

      case 'EN_PAUSE':
        return 'En pause';

      case 'TERMINEE':
        return 'Terminée';

      case 'CLOSED':
        return 'Fermée';

      case null:
      case undefined:
        return 'Non réalisée';

      default:
        return status;

    }

  }

  getCeremonyStatusIcon(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'ACTIVE':
        return 'play_circle';

      case 'EN_PAUSE':
        return 'pause_circle';

      case 'TERMINEE':
        return 'check_circle';

      case 'CLOSED':
        return 'lock';

      default:
        return 'radio_button_unchecked';

    }

  }

  getCeremonyStatusClass(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'ACTIVE':
        return 'ceremony-active';

      case 'EN_PAUSE':
        return 'ceremony-paused';

      case 'TERMINEE':
      case 'CLOSED':
        return 'ceremony-completed';

      default:
        return 'ceremony-pending';

    }

  }

  getPriorityLabel(
    priority: string | null | undefined
  ): string {

    switch (priority) {

      case 'FAIBLE':
        return 'Faible';

      case 'MOYENNE':
        return 'Moyenne';

      case 'HAUTE':
      case 'ELEVEE':
        return 'Élevée';

      case 'URGENTE':
        return 'Urgente';

      case 'CRITIQUE':
        return 'Critique';

      default:
        return priority ?? 'Non définie';

    }

  }

  getPriorityIcon(
    priority: string | null | undefined
  ): string {

    switch (priority) {

      case 'URGENTE':
      case 'CRITIQUE':
        return 'priority_high';

      case 'HAUTE':
      case 'ELEVEE':
        return 'keyboard_double_arrow_up';

      case 'MOYENNE':
        return 'drag_handle';

      case 'FAIBLE':
        return 'keyboard_double_arrow_down';

      default:
        return 'flag';

    }

  }

  getPriorityClass(
    priority: string | null | undefined
  ): string {

    switch (priority) {

      case 'URGENTE':
      case 'CRITIQUE':
        return 'priority-critical';

      case 'HAUTE':
      case 'ELEVEE':
        return 'priority-high';

      case 'MOYENNE':
        return 'priority-medium';

      case 'FAIBLE':
        return 'priority-low';

      default:
        return 'priority-default';

    }

  }

}