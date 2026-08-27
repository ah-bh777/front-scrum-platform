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

import { RetroService } from '../../../workspace-components/services/retro-service';
import { SprintService } from '../../../workspace-components/services/SprintService';

@Component({
  selector: 'app-workspace-retrospective-page',
  standalone: true,

  imports: [
    DatePipe,
    MatCardModule,
    MatDividerModule,
    MatIconModule
  ],

  templateUrl: './workspace-retrospectives-page.html',
  styleUrl: './workspace-retrospectives-page.css',

  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceRetrospectivesPage {

  // =====================================================
  // SERVICES
  // =====================================================

  private readonly route =
    inject(ActivatedRoute);

  readonly retroService =
    inject(RetroService);

  readonly sprintService =
    inject(SprintService);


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
  // RETROS
  // =====================================================

  /**
   * All retrospective sessions
   * belonging to the current sprint.
   */
  readonly retros = computed(() =>
    this.sprint()?.retros ?? []
  );


  /**
   * Currently selected retrospective.
   *
   * null   = show selection
   * number = show details
   */
  readonly selectedRetroId =
    signal<number | null>(null);


  // =====================================================
  // SELECTED RETRO DETAILS
  // =====================================================

  readonly retro = computed(() =>
    this.retroService.session()
  );


  readonly loading = computed(() =>
    this.retroService.loading()
  );


  readonly error = computed(() =>
    this.retroService.error()
  );


  // =====================================================
  // LOAD DATA
  // =====================================================

  constructor() {

    // ---------------------------------------------------
    // Load sprint
    // ---------------------------------------------------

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


    // ---------------------------------------------------
    // Load selected retrospective
    // ---------------------------------------------------

    effect(() => {

      const selectedId =
        this.selectedRetroId();

      if (!selectedId) {
        return;
      }

      this.retroService.loadSession(
        selectedId
      );
    });
  }


  // =====================================================
  // RETRO SELECTION
  // =====================================================

  selectRetro(
    sessionId: number
  ): void {

    this.selectedRetroId.set(
      sessionId
    );
  }


  // =====================================================
  // BACK TO RETRO SELECTION
  // =====================================================

  backToRetroSelection(): void {

    this.selectedRetroId.set(null);

    this.retroService.clear();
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
}