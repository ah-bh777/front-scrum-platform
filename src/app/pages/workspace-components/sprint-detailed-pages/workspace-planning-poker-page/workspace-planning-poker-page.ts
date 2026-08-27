import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';

import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

import { PokerService } from '../../../workspace-components/services/poker-service';
import { SprintService } from '../../../workspace-components/services/SprintService';


@Component({
  selector: 'app-workspace-planning-poker-page',

  standalone: true,

  imports: [
    DatePipe,
    MatCardModule,
    MatDividerModule,
    MatIconModule
  ],

  templateUrl: './workspace-planning-poker-page.html',

  styleUrl: './workspace-planning-poker-page.css',

  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspacePlanningPokerPage {

  // =====================================================
  // SERVICES
  // =====================================================

  private readonly route = inject(ActivatedRoute);

  readonly pokerService = inject(PokerService);

  readonly sprintService = inject(SprintService);


  // =====================================================
  // ROUTE
  // =====================================================

  readonly sprintId = computed(() => {

    const value =
      this.route.snapshot.paramMap.get('sprintId');

    return value
      ? Number(value)
      : null;

  });


  // =====================================================
  // SPRINT
  // =====================================================

  readonly sprint = computed(() =>
    this.sprintService.sprint()
  );


  // =====================================================
  // POKERS
  // =====================================================

  /**
   * All Planning Poker sessions
   * belonging to the current sprint.
   */
  readonly pokers = computed(() =>
    this.sprint()?.pokers ?? []
  );


  /**
   * Currently selected Poker session.
   *
   * null = show Poker selection page
   * number = show Poker details
   */
  readonly selectedPokerId =
    signal<number | null>(null);


  /**
   * Loaded Poker session details.
   */
  readonly poker = computed(() =>
    this.pokerService.session()
  );


  readonly loading = computed(() =>
    this.pokerService.loading()
  );


  readonly error = computed(() =>
    this.pokerService.error()
  );


  // =====================================================
  // FILTER STATE
  // =====================================================

  readonly searchTerm = signal('');

  readonly selectedPriority = signal('');

  readonly selectedPlanningStatus = signal('');

  readonly selectedExecutionStatus = signal('');


  // =====================================================
  // RAW SELECTIONS
  // =====================================================

  readonly selections = computed(() =>
    this.poker()?.selections ?? []
  );


  // =====================================================
  // AVAILABLE PRIORITIES
  // =====================================================

  readonly availablePriorities = computed(() => {

    const values =
      this.selections()
        .map(selection =>
          selection.sprintUserStory.priorite
        )
        .filter(
          (value): value is string =>
            !!value
        );

    return [...new Set(values)];

  });


  // =====================================================
  // AVAILABLE PLANNING STATUSES
  // =====================================================

  readonly availablePlanningStatuses = computed(() => {

    const values =
      this.selections()
        .map(selection =>
          selection.sprintUserStory.statut
        )
        .filter(
          (value): value is string =>
            !!value
        );

    return [...new Set(values)];

  });


  // =====================================================
  // AVAILABLE EXECUTION STATUSES
  // =====================================================

  readonly availableExecutionStatuses = computed(() => {

    const values =
      this.selections()
        .map(selection =>
          this.getExecutionStatus(
            selection.sprintUserStory
          )
        )
        .filter(
          (value): value is string =>
            !!value
        );

    return [...new Set(values)];

  });


  // =====================================================
  // FILTERED STORIES
  // =====================================================

  readonly filteredSelections = computed(() => {

    const search =
      this.searchTerm()
        .trim()
        .toLowerCase();

    const priority =
      this.selectedPriority();

    const planning =
      this.selectedPlanningStatus();

    const execution =
      this.selectedExecutionStatus();


    return this.selections().filter(selection => {

      const story =
        selection.sprintUserStory;


      const matchesSearch =
        !search ||
        story.titre
          ?.toLowerCase()
          .includes(search) ||
        story.description
          ?.toLowerCase()
          .includes(search);


      const matchesPriority =
        !priority ||
        story.priorite === priority;


      const matchesPlanning =
        !planning ||
        story.statut === planning;


      const executionStatus =
        this.getExecutionStatus(story);


      const matchesExecution =
        !execution ||
        executionStatus === execution;


      return (
        matchesSearch &&
        matchesPriority &&
        matchesPlanning &&
        matchesExecution
      );

    });

  });


  // =====================================================
  // LOAD SPRINT
  // =====================================================

  constructor() {

    effect(() => {

      const sprintId =
        this.sprintId();

      if (!sprintId) {

        console.error(
          'Sprint ID not found in route.'
        );

        return;
      }

      this.sprintService.loadSprint(
        sprintId
      );

    });


    // ===================================================
    // LOAD SELECTED POKER
    // ===================================================

    effect(() => {

      const selectedId =
        this.selectedPokerId();

      if (!selectedId) {
        return;
      }

      this.pokerService.loadSession(
        selectedId
      );

    });

  }


  // =====================================================
  // POKER SELECTION
  // =====================================================

  selectPoker(
    sessionId: number
  ): void {

    this.selectedPokerId.set(
      sessionId
    );

    this.resetFilters();

  }


  // =====================================================
  // BACK TO POKER SELECTION
  // =====================================================

  backToPokerSelection(): void {

    this.selectedPokerId.set(null);

    this.resetFilters();

  }


  // =====================================================
  // FILTER METHODS
  // =====================================================

  setSearchTerm(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;

    this.searchTerm.set(
      input.value
    );

  }


  setPriority(
    event: Event
  ): void {

    const select =
      event.target as HTMLSelectElement;

    this.selectedPriority.set(
      select.value
    );

  }


  setPlanningStatus(
    event: Event
  ): void {

    const select =
      event.target as HTMLSelectElement;

    this.selectedPlanningStatus.set(
      select.value
    );

  }


  setExecutionStatus(
    event: Event
  ): void {

    const select =
      event.target as HTMLSelectElement;

    this.selectedExecutionStatus.set(
      select.value
    );

  }


  resetFilters(): void {

    this.searchTerm.set('');

    this.selectedPriority.set('');

    this.selectedPlanningStatus.set('');

    this.selectedExecutionStatus.set('');

  }


  // =====================================================
  // EXECUTION STATUS
  // =====================================================

  getExecutionStatus(
    story: any
  ): string | null {

    return story?.executionStatus
      ?? null;

  }


  // =====================================================
  // SESSION STATUS
  // =====================================================

  getStatusLabel(
    status: string
  ): string {

    switch (status) {

      case 'ACTIVE':
        return 'Active';

      case 'TERMINEE':
        return 'Terminée';

      case 'CLOSED':
        return 'Fermée';

      default:
        return status;

    }

  }


  getStatusIcon(
    status: string
  ): string {

    switch (status) {

      case 'ACTIVE':
        return 'play_circle';

      case 'TERMINEE':
        return 'check_circle';

      case 'CLOSED':
        return 'lock';

      default:
        return 'event';

    }

  }


  // =====================================================
  // STORY LABELS
  // =====================================================

  getStoryStatusLabel(
    status: string
  ): string {

    switch (status) {

      case 'SELECTIONNEE':
        return 'Sélectionnée';

      case 'ESTIMEE':
        return 'Estimée';

      case 'RETIREE':
        return 'Retirée';

      default:
        return status;

    }

  }


  getExecutionStatusLabel(
    status: string | null
  ): string {

    switch (status) {

      case 'A_FAIRE':
        return 'À faire';

      case 'EN_COURS':
        return 'En cours';

      case 'TERMINEE':
        return 'Terminée';

      case 'BLOQUEE':
        return 'Bloquée';

      default:
        return status ?? '';

    }

  }


  // =====================================================
  // DISPLAY HELPERS
  // =====================================================

  getPlanningClass(
    status: string
  ): string {

    switch (status) {

      case 'SELECTIONNEE':
        return 'badge-selected';

      case 'ESTIMEE':
        return 'badge-estimated';

      case 'RETIREE':
        return 'badge-removed';

      default:
        return 'badge-default';

    }

  }


  getPriorityClass(
    priority: string
  ): string {

    switch (priority) {

      case 'HAUTE':
        return 'priority-high';

      case 'MOYENNE':
        return 'priority-medium';

      case 'FAIBLE':
        return 'priority-low';

      default:
        return 'priority-default';

    }

  }


  getExecutionClass(
    status: string | null
  ): string {

    switch (status) {

      case 'A_FAIRE':
        return 'execution-todo';

      case 'EN_COURS':
        return 'execution-progress';

      case 'TERMINEE':
        return 'execution-done';

      case 'BLOQUEE':
        return 'execution-blocked';

      default:
        return 'execution-default';

    }

  }

}