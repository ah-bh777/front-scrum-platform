import {
  Component,
  computed,
  effect,
  inject,
  OnDestroy,
  untracked
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { DatePipe } from '@angular/common';

import { toSignal } from '@angular/core/rxjs-interop';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';

import { SprintService } from '../../../pages/workspace-components/services/SprintService';

@Component({
  selector: 'app-workspace-sprint-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    DatePipe,
    MatCardModule,
    MatDividerModule
  ],
  templateUrl: './workspace-sprint-layout.html',
  styleUrl: './workspace-sprint-layout.css'
})
export class WorkspaceSprintLayout implements OnDestroy {

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly snackBar = inject(MatSnackBar);

  readonly sprintService = inject(SprintService);

  private readonly sprintRoute =
    this.route.pathFromRoot.find(
      route => route.snapshot.paramMap.has('sprintId')
    ) ?? this.route;

  private readonly params = toSignal(
    this.sprintRoute.paramMap,
    {
      initialValue: this.sprintRoute.snapshot.paramMap
    }
  );

  readonly espaceId = computed(() =>
    Number(this.params().get('espaceId'))
  );

  readonly sprintId = computed(() =>
    Number(this.params().get('sprintId'))
  );

  readonly currentSprint = computed(() => {

    const sprint = this.sprintService.sprint();

    if (
      !sprint ||
      sprint.sprintId !== this.sprintId() ||
      sprint.espaceId !== this.espaceId()
    ) {
      return null;
    }

    return sprint;

  });

  constructor() {

    this.sprintService.clearSprint();

    effect(() => {

      const id = this.sprintId();
      const workspaceId = this.espaceId();

      untracked(() => {

        if (
          !Number.isSafeInteger(id) ||
          !Number.isSafeInteger(workspaceId) ||
          id <= 0 ||
          workspaceId <= 0
        ) {

          this.sprintService.clearSprint();

          void this.router.navigate(['/dashboard'], {
            replaceUrl: true
          });

          return;

        }

        this.sprintService.loadSprint(id);

      });

    });

    effect(() => {

      const errorStatus = this.sprintService.errorStatus();

      if (errorStatus !== 403) {
        return;
      }

      untracked(() => {

        this.snackBar.open(
          "Vous n'êtes pas autorisé à accéder à ce Sprint.",
          'Fermer',
          {
            duration: 4000
          }
        );

        void this.router.navigate(
          [
            '/workspace',
            this.espaceId(),
            'sprints'
          ],
          {
            replaceUrl: true
          }
        );

      });

    });

  }

  ngOnDestroy(): void {

    this.sprintService.clearSprint();

  }

}