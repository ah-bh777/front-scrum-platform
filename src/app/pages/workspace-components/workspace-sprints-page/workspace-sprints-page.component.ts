import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { WorkspaceService } from '../../../workspaces/workspace.service';
import { SprintSummary } from '../models/sprint/sprint-summary.model';


@Component({
  selector: 'app-workspace-sprints-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,

  imports: [
    DatePipe,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    MatProgressBarModule,
    MatIconModule,
    MatDividerModule
  ],

  templateUrl: './workspace-sprints-page.component.html',
  styleUrl: './workspace-sprints-page.component.css'
})

export class WorkspaceSprintsPageComponent {

  readonly workspaceService = inject(WorkspaceService);

  private readonly router = inject(Router);

  // ==========================
  // Workspace
  // ==========================

  readonly workspace = computed(() =>
    this.workspaceService.workspace()
  );

  // ==========================
  // Sprints
  // ==========================

  readonly sprints = computed(() =>
    this.workspace()?.sprints ?? []
  );

  // ==========================
  // Expanded sprint
  // ==========================

  readonly expandedSprintId = signal<number | null>(null);

  toggleSprint(sprintId: number): void {
    this.expandedSprintId.update(current =>
      current === sprintId
        ? null
        : sprintId
    );
  }

  // ==========================
  // Open sprint
  // ==========================

  openSprint(sprint: SprintSummary): void {

    const workspace = this.workspace();

    if (!workspace) {
      return;
    }

    this.router.navigate([
      '/workspace',
      workspace.espaceId,
      'sprints',
      sprint.sprintId,
      'dashboard'
    ]);
  }


  searchTerm = signal('');
statusFilter = signal('ALL');


availableStatuses = computed(() => {

  const statuses = this.sprints()
    .map(sprint => sprint.statut)
    .filter(
      (status): status is string =>
        !!status
    );

  return [...new Set(statuses)];

});


filteredSprints = computed(() => {

  const search = this.searchTerm()
    .trim()
    .toLowerCase();

  const status = this.statusFilter();

  return this.sprints().filter(sprint => {

    const matchesSearch =
      !search ||
      sprint.titre
        ?.toLowerCase()
        .includes(search) ||
      sprint.objectif
        ?.toLowerCase()
        .includes(search) ||
      String(sprint.sprintId)
        .includes(search);

    const matchesStatus =
      status === 'ALL' ||
      sprint.statut === status;

    return matchesSearch && matchesStatus;

  });

});


onSearch(event: Event): void {

  const input =
    event.target as HTMLInputElement;

  this.searchTerm.set(input.value);

}


onStatusFilter(event: Event): void {

  const select =
    event.target as HTMLSelectElement;

  this.statusFilter.set(select.value);

}


clearSearch(): void {

  this.searchTerm.set('');

}


resetFilters(): void {

  this.searchTerm.set('');
  this.statusFilter.set('ALL');

}

  // ==========================
  // Planning labels
  // ==========================

  planningLabel(status: string): string {

    switch (status) {

      case 'SELECTIONNEE':
        return 'Sélectionnée';

      case 'ESTIMEE':
        return 'Estimée';

      case 'ENGAGEE':
        return 'Engagée';

      default:
        return status;
    }
  }

  // ==========================
  // Planning CSS classes
  // ==========================

  planningClass(status: string): string {

    switch (status) {

      case 'SELECTIONNEE':
        return 'planning-selected';

      case 'ESTIMEE':
        return 'planning-estimated';

      case 'ENGAGEE':
        return 'planning-committed';

      default:
        return 'planning-default';
    }
  }

  // ==========================
  // Execution labels
  // ==========================

  executionLabel(status: string): string {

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
        return status;
    }
  }

  // ==========================
  // Execution CSS classes
  // ==========================

  executionClass(status: string): string {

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

  // ==========================
  // Sprint status
  // ==========================

  sprintStatus(status: string): string {

    switch (status) {

      case 'ACTIVE':
        return 'En cours';

      case 'PLANIFIE':
        return 'Planifié';

      case 'TERMINE':
        return 'Terminé';

      default:
        return status;
    }
  }
}