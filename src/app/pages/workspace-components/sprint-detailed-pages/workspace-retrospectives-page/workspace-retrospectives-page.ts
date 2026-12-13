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

  private readonly route =
    inject(ActivatedRoute);

  readonly retroService =
    inject(RetroService);

  readonly sprintService =
    inject(SprintService);

  readonly sprintId = computed(() => {

    const value =
      this.route.snapshot.paramMap.get('sprintId');

    return value
      ? Number(value)
      : null;
  });

  readonly sprint = computed(() =>
    this.sprintService.sprint()
  );

  readonly retros = computed(() =>
    this.sprint()?.retros ?? []
  );

  readonly selectedRetroId =
    signal<number | null>(null);

  readonly retro = computed(() =>
    this.retroService.session()
  );

  readonly loading = computed(() =>
    this.retroService.loading()
  );

  readonly error = computed(() =>
    this.retroService.error()
  );

  constructor() {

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

  selectRetro(
    sessionId: number
  ): void {

    this.selectedRetroId.set(
      sessionId
    );
  }

  backToRetroSelection(): void {

    this.selectedRetroId.set(null);

    this.retroService.clear();
  }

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