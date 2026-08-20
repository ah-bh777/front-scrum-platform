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
  SprintDashboard
} from '../../models/sprint/sprint-dashboard.model';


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

  // =====================================================
  // SERVICE
  // =====================================================

  readonly sprintService =
    inject(SprintService);


  // =====================================================
  // DASHBOARD SPRINT
  // =====================================================
  //
  // The SprintService is shared with the other sprint pages
  // and uses SprintDetails.
  //
  // This dashboard receives the richer dashboard response.
  //
  // =====================================================

  readonly sprint =
    computed<SprintDashboard | null>(() => {

      return this.sprintService.sprint() as unknown as SprintDashboard;

    });


  // =====================================================
  // LOADING
  // =====================================================

  readonly loading = computed(() =>
    this.sprintService.loading()
  );


  // =====================================================
  // ERROR
  // =====================================================

  readonly error = computed(() =>
    this.sprintService.error()
  );


  // =====================================================
  // STORY STATUS
  // =====================================================

  getExecutionStatus(
    story: SprintDashboard['userStories'][number]
  ): string {

    return story.executionStatus ?? 'INCONNU';

  }


  getExecutionStatusLabel(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'A_FAIRE':
        return 'À faire';

      case 'EN_COURS':
        return 'En cours';

      case 'A_TESTER':
        return 'À tester';

      case 'TERMINEE':
        return 'Terminée';

      case 'BLOCKAGE':
        return 'Bloquée';

      default:
        return 'Non défini';
    }

  }


  getExecutionStatusIcon(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'A_FAIRE':
        return 'radio_button_unchecked';

      case 'EN_COURS':
        return 'pending';

      case 'A_TESTER':
        return 'science';

      case 'TERMINEE':
        return 'check_circle';

      case 'BLOCKAGE':
        return 'block';

      default:
        return 'help_outline';
    }

  }


  // =====================================================
  // PLANNING STATUS
  // =====================================================

  getPlanningStatusLabel(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'ESTIMEE':
        return 'Estimée';

      case 'SELECTIONNEE':
        return 'Sélectionnée';

      case 'RETIREE':
        return 'Retirée';

      default:
        return status ?? 'Non défini';
    }

  }


  // =====================================================
  // CEREMONY STATUS
  // =====================================================

  getCeremonyStatusLabel(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'ACTIVE':
        return 'Active';

      case 'TERMINEE':
        return 'Terminée';

      case 'CLOSED':
        return 'Fermée';

      default:
        return status ?? 'Non défini';
    }

  }


  getCeremonyStatusIcon(
    status: string | null | undefined
  ): string {

    switch (status) {

      case 'ACTIVE':
        return 'play_circle';

      case 'TERMINEE':
        return 'check_circle';

      case 'CLOSED':
        return 'lock';

      default:
        return 'radio_button_unchecked';
    }

  }


  // =====================================================
  // PRIORITY
  // =====================================================

  getPriorityLabel(
    priority: string | null | undefined
  ): string {

    switch (priority) {

      case 'FAIBLE':
        return 'Faible';

      case 'MOYENNE':
        return 'Moyenne';

      case 'HAUTE':
        return 'Haute';

      case 'URGENTE':
        return 'Urgente';

      default:
        return priority ?? 'Non définie';
    }

  }


  getPriorityIcon(
    priority: string | null | undefined
  ): string {

    switch (priority) {

      case 'URGENTE':
        return 'priority_high';

      case 'HAUTE':
        return 'keyboard_double_arrow_up';

      case 'MOYENNE':
        return 'drag_handle';

      case 'FAIBLE':
        return 'keyboard_double_arrow_down';

      default:
        return 'flag';
    }

  }

}