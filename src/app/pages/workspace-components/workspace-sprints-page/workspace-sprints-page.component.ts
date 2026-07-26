import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';

import { WorkspaceService } from '../../../workspaces/workspace.service';

@Component({
  selector: 'app-workspace-sprints-page',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    MatCardModule,
    MatProgressBarModule,
    MatChipsModule,
    MatButtonModule
  ],
  templateUrl: './workspace-sprints-page.component.html',
  styleUrl: './workspace-sprints-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceSprintsPageComponent {

  readonly workspaceService = inject(WorkspaceService);

  readonly workspace = computed(() =>
    this.workspaceService.workspace()
  );

  readonly sprints = computed(() =>
    this.workspace()?.sprints ?? []
  );

  /**
   * Currently expanded sprint.
   * null = all collapsed.
   */
  readonly expandedSprintId = signal<number | null>(null);

  toggleSprint(sprintId: number): void {

    if (this.expandedSprintId() === sprintId) {

      this.expandedSprintId.set(null);

      return;

    }

    this.expandedSprintId.set(sprintId);

  }

}