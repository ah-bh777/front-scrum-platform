import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  DestroyRef
} from '@angular/core';

import { DatePipe, DecimalPipe } from '@angular/common';

import {
  HttpClient,
  HttpErrorResponse
} from '@angular/common/http';

import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  Observable,
  finalize,
  switchMap,
  map,
  of
} from 'rxjs';

import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';

import { WorkspaceService } from '../../../workspaces/workspace.service';
import { AuthService } from '../../../auth/auth.service';

import {
  SprintService,
  SprintResponseDTO
} from '../services/SprintService';

import { SprintSummary } from '../models/sprint/sprint-summary.model';
import { SprintDetails } from '../models/sprint/sprint-details.model';

import { CreateSprintDialogComponent } from './create-sprint-dialog.component';
import { EditSprintDialogComponent } from './edit-sprint-dialog.component';

import {
  SprintLifecycleDialog,
  SprintLifecycleAction,
  SprintLifecycleDialogData,
  SprintLifecycleDialogResult
} from './sprint-lifecycle-dialog/sprint-lifecycle-dialog';

interface BacklogStory {
  id: number;
  espaceId?: number;
}

type ActivationCheckResult =
  | {
      status: 'READY';
      dureeJours: number | null;
    }
  | {
      status: 'EDIT_REQUIRED';
    }
  | {
      status: 'BACKLOG_REQUIRED';
    }
  | {
      status: 'INVALID_STATE';
    };

@Component({
  selector: 'app-workspace-sprints-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    DecimalPipe,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    MatProgressBarModule,
    MatIconModule,
    MatDividerModule,
    MatDialogModule
  ],
  templateUrl: './workspace-sprints-page.component.html',
  styleUrl: './workspace-sprints-page.component.css'
})
export class WorkspaceSprintsPageComponent {

  readonly workspaceService = inject(WorkspaceService);

  private readonly authService = inject(AuthService);
  private readonly sprintService = inject(SprintService);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  private readonly membershipsLoadedFor =
    signal<number | null>(null);

  readonly lifecycleDialogOpen = signal(false);

  readonly lifecycleLoading = signal(false);

  readonly lifecycleSprintId = signal<number | null>(null);

  readonly lifecycleAction =
    signal<SprintLifecycleAction | null>(null);

  readonly lifecycleBusy = computed(() =>
    this.lifecycleDialogOpen() ||
    this.lifecycleLoading()
  );

  readonly workspace = computed(() =>
    this.workspaceService.workspace()
  );

  readonly canCreateSprint = computed(() => {

    const workspaceId = this.workspace()?.espaceId;
    const userId = this.authService.userId();

    return workspaceId != null &&
      userId != null &&
      this.membershipsLoadedFor() === userId &&
      this.workspaceService.workspaces().some(
        workspace =>
          workspace.espaceId === workspaceId &&
          workspace.role === 'SCRUM_MASTER'
      );

  });

  readonly sprints = computed(() =>
    this.workspace()?.sprints ?? []
  );

  readonly hasActiveSprint = computed(() =>
    this.sprints().some(
      sprint => sprint.statut === 'ACTIF'
    )
  );

  readonly sprintCounts = computed(() => {

    const sprints = this.sprints();

    return {
      total: sprints.length,

      active: sprints.filter(
        sprint => sprint.statut === 'ACTIF'
      ).length,

      planned: sprints.filter(
        sprint => sprint.statut === 'PLANIFIE'
      ).length,

      finished: sprints.filter(
        sprint => sprint.statut === 'TERMINE'
      ).length,

      cancelled: sprints.filter(
        sprint => sprint.statut === 'ANNULE'
      ).length
    };

  });

  readonly expandedSprintId = signal<number | null>(null);

  readonly searchTerm = signal('');

  readonly statusFilter = signal('ALL');

  readonly availableStatuses = computed(() => [
    ...new Set(
      this.sprints()
        .map(sprint => sprint.statut)
        .filter((status): status is string => !!status)
    )
  ]);

  readonly filteredSprints = computed(() => {

    const search = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();

    return this.sprints().filter(sprint => {

      const matchesSearch =
        !search ||
        sprint.titre?.toLowerCase().includes(search) ||
        sprint.objectif?.toLowerCase().includes(search) ||
        String(sprint.sprintId).includes(search);

      return matchesSearch &&
        (status === 'ALL' || sprint.statut === status);

    });

  });

  constructor() {

    effect(onCleanup => {

      const userId = this.authService.userId();

      this.membershipsLoadedFor.set(null);

      if (userId == null) {
        return;
      }

      const subscription = this.workspaceService
        .getUserWorkspaces()
        .subscribe({

          next: () => {
            this.membershipsLoadedFor.set(userId);
          },

          error: () => {
            this.membershipsLoadedFor.set(null);
          }

        });

      onCleanup(() => subscription.unsubscribe());

    });

  }

  openCreateSprint(): void {

    const workspaceId = this.workspace()?.espaceId;

    if (
      !this.canCreateSprint() ||
      workspaceId == null ||
      this.lifecycleBusy()
    ) {
      return;
    }

    const dialogRef = this.dialog.open(
      CreateSprintDialogComponent,
      {
        width: 'min(680px, 96vw)',
        maxWidth: '96vw',
        maxHeight: '92vh',
        autoFocus: false,
        data: {
          espaceId: workspaceId
        }
      }
    );

    dialogRef.afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(created => {

        if (created !== true) {
          return;
        }

        this.snackBar.open(
          'Sprint créé avec succès.',
          'Fermer',
          {
            duration: 4000
          }
        );

        if (this.workspace()?.espaceId === workspaceId) {

          this.workspaceService.loadWorkspace(workspaceId);

        }

      });

  }

  openEditSprint(sprint: SprintSummary): void {

    if (
      !this.canEditSprint(sprint) ||
      this.lifecycleBusy()
    ) {
      return;
    }

    const workspaceId = this.workspace()?.espaceId;

    if (workspaceId == null) {
      return;
    }

    const dialogRef = this.dialog.open<
      EditSprintDialogComponent,
      SprintSummary,
      SprintDetails
    >(
      EditSprintDialogComponent,
      {
        width: 'min(900px, 96vw)',
        maxWidth: '96vw',
        maxHeight: '90vh',
        autoFocus: false,
        data: sprint
      }
    );

    dialogRef.afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(updatedSprint => {

        if (!updatedSprint) {
          return;
        }

        this.snackBar.open(
          'Sprint modifié avec succès.',
          'Fermer',
          {
            duration: 4000
          }
        );

        if (this.workspace()?.espaceId === workspaceId) {

          this.expandedSprintId.set(
            updatedSprint.sprintId
          );

          this.workspaceService.loadWorkspace(workspaceId);

        }

      });

  }

  activateSprint(sprint: SprintSummary): void {

    const workspaceId = this.workspace()?.espaceId;

    if (
      workspaceId == null ||
      this.lifecycleBusy() ||
      !this.canActivateSprint(sprint)
    ) {
      return;
    }

    this.lifecycleLoading.set(true);
    this.lifecycleSprintId.set(sprint.sprintId);
    this.lifecycleAction.set('activate');

    this.sprintService
      .getSprintDetails(sprint.sprintId)
      .pipe(

        switchMap(details => {

          if (
            details.espaceId !== workspaceId ||
            details.statut !== 'PLANIFIE'
          ) {

            return of<ActivationCheckResult>({
              status: 'INVALID_STATE'
            });

          }

          const stories = details.userStories ?? [];

          const hasActiveStories = stories.some(
            story => story.planningStatus !== 'RETIREE'
          );

          if (hasActiveStories) {

            return of<ActivationCheckResult>({
              status: 'READY',
              dureeJours: details.dureeJours ?? null
            });

          }

          const hasRestorableStories = stories.some(
            story => story.planningStatus === 'RETIREE'
          );

          if (hasRestorableStories) {

            return of<ActivationCheckResult>({
              status: 'EDIT_REQUIRED'
            });

          }

          const associatedIds = new Set(
            stories.map(story => story.userStoryId)
          );

          return this.http.get<BacklogStory[]>(
            `http://localhost:8080/api/user-stories/espace/${workspaceId}`
          ).pipe(

            map((backlog): ActivationCheckResult => {

              const hasAvailableStories = backlog.some(
                story =>
                  Number.isSafeInteger(story.id) &&
                  story.id > 0 &&
                  (
                    story.espaceId == null ||
                    story.espaceId === workspaceId
                  ) &&
                  !associatedIds.has(story.id)
              );

              return hasAvailableStories
                ? { status: 'EDIT_REQUIRED' }
                : { status: 'BACKLOG_REQUIRED' };

            })

          );

        }),

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          if (!this.lifecycleDialogOpen()) {

            this.resetLifecycleState();

          }

        })

      )
      .subscribe({

        next: result => {

          this.resetLifecycleState();

          if (
            this.workspace()?.espaceId !== workspaceId ||
            !this.canCreateSprint()
          ) {
            return;
          }

          const currentSprint = this.sprints().find(
            item => item.sprintId === sprint.sprintId
          );

          if (
            !currentSprint ||
            !this.canActivateSprint(currentSprint)
          ) {
            return;
          }

          switch (result.status) {

            case 'READY':

              this.openLifecycleDialog(
                currentSprint,
                'activate',
                result.dureeJours
              );

              break;

            case 'EDIT_REQUIRED':

              this.snackBar.open(
                'Ajoutez ou restaurez au moins une User Story avant de démarrer le Sprint.',
                'Fermer',
                {
                  duration: 5000
                }
              );

              this.openEditSprint(currentSprint);

              break;

            case 'BACKLOG_REQUIRED':

              this.snackBar.open(
                'Le Product Backlog est vide. Créez au moins une User Story.',
                'Fermer',
                {
                  duration: 6000
                }
              );

              this.goToBacklog(workspaceId);

              break;

            case 'INVALID_STATE':

              this.snackBar.open(
                "Ce Sprint ne peut plus être démarré dans son état actuel.",
                'Fermer',
                {
                  duration: 5000
                }
              );

              this.workspaceService.loadWorkspace(workspaceId);

              break;

          }

        },

        error: (error: HttpErrorResponse) => {

          this.resetLifecycleState();

          this.snackBar.open(
            this.sprintService.getErrorMessage(error),
            'Fermer',
            {
              duration: 6000
            }
          );

        }

      });

  }

  completeSprint(sprint: SprintSummary): void {

    this.openLifecycleDialog(sprint, 'complete');

  }

  cancelSprint(sprint: SprintSummary): void {

    this.openLifecycleDialog(sprint, 'cancel');

  }

  goToBacklog(workspaceId: number): void {

    if (
      this.workspace()?.espaceId !== workspaceId ||
      !this.canCreateSprint()
    ) {
      return;
    }

    void this.router.navigate([
      '/workspace',
      workspaceId,
      'backlog'
    ]);

  }

  private openLifecycleDialog(
    sprint: SprintSummary,
    action: SprintLifecycleAction,
    savedDuration: number | null = null
  ): void {

    const workspaceId = this.workspace()?.espaceId;

    if (
      workspaceId == null ||
      this.lifecycleBusy() ||
      !this.canPerformLifecycleAction(sprint, action)
    ) {
      return;
    }

    this.lifecycleDialogOpen.set(true);

    const dialogRef = this.dialog.open<
      SprintLifecycleDialog,
      SprintLifecycleDialogData,
      SprintLifecycleDialogResult | false
    >(
      SprintLifecycleDialog,
      {
        width: 'min(500px, 96vw)',
        maxWidth: '96vw',
        maxHeight: '90vh',
        autoFocus: false,
        data: {
          action,
          sprintId: sprint.sprintId,
          sprintTitle: sprint.titre,
          dureeJours: savedDuration
        }
      }
    );

    dialogRef.afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(result => {

        this.lifecycleDialogOpen.set(false);

        if (!result || result.action !== action) {
          return;
        }

        if (this.workspace()?.espaceId !== workspaceId) {
          return;
        }

        const currentSprint = this.sprints().find(
          item => item.sprintId === sprint.sprintId
        );

        if (
          !currentSprint ||
          !this.canPerformLifecycleAction(
            currentSprint,
            action
          )
        ) {

          this.snackBar.open(
            "Cette action n'est plus disponible pour ce Sprint.",
            'Fermer',
            {
              duration: 4000
            }
          );

          return;

        }

        this.executeLifecycleAction(
          currentSprint,
          workspaceId,
          result,
          savedDuration
        );

      });

  }

  private executeLifecycleAction(
    sprint: SprintSummary,
    workspaceId: number,
    result: SprintLifecycleDialogResult,
    savedDuration: number | null = null
  ): void {

    if (this.lifecycleBusy()) {
      return;
    }

    const action = result.action;

    if (result.action === 'activate') {

      const effectiveDuration =
        result.dureeJours ?? savedDuration;

      if (
        effectiveDuration === null ||
        !Number.isSafeInteger(effectiveDuration) ||
        effectiveDuration < 7
      ) {

        this.snackBar.open(
          'La durée minimale est de 7 jours ouvrés.',
          'Fermer',
          {
            duration: 4000
          }
        );

        return;

      }

    }

    this.lifecycleLoading.set(true);
    this.lifecycleSprintId.set(sprint.sprintId);
    this.lifecycleAction.set(action);

    let request$: Observable<SprintResponseDTO>;

    switch (result.action) {

      case 'activate':

        request$ = this.sprintService.activateSprint(
          sprint.sprintId,
          result.dureeJours
        );

        break;

      case 'complete':

        request$ = this.sprintService.completeSprint(
          sprint.sprintId
        );

        break;

      case 'cancel':

        request$ = this.sprintService.cancelSprint(
          sprint.sprintId
        );

        break;

    }

    request$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: response => {

          this.snackBar.open(
            this.getLifecycleSuccessMessage(action),
            'Fermer',
            {
              duration: 4000
            }
          );

          if (this.workspace()?.espaceId !== workspaceId) {

            this.resetLifecycleState();

            return;

          }

          this.expandedSprintId.set(response.id);

          this.refreshAfterLifecycle(workspaceId);

        },

        error: (error: HttpErrorResponse) => {

          this.resetLifecycleState();

          this.snackBar.open(
            this.sprintService.getErrorMessage(error),
            'Fermer',
            {
              duration: 6000
            }
          );

          if (
            error.status === 409 &&
            this.workspace()?.espaceId === workspaceId
          ) {

            this.workspaceService.loadWorkspace(workspaceId);

          }

        }

      });

  }

  private refreshAfterLifecycle(
    workspaceId: number
  ): void {

    this.workspaceService
      .getWorkspaceDashboard(workspaceId)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.resetLifecycleState();

        })

      )
      .subscribe({

        next: workspace => {

          if (this.workspace()?.espaceId === workspaceId) {

            this.workspaceService.workspace.set(workspace);

          }

        },

        error: () => {

          this.snackBar.open(
            "Le Sprint a été mis à jour. Actualisez la page pour afficher son nouvel état.",
            'Fermer',
            {
              duration: 6000
            }
          );

        }

      });

  }

  private resetLifecycleState(): void {

    this.lifecycleLoading.set(false);
    this.lifecycleSprintId.set(null);
    this.lifecycleAction.set(null);

  }

  private canPerformLifecycleAction(
    sprint: SprintSummary,
    action: SprintLifecycleAction
  ): boolean {

    switch (action) {

      case 'activate':
        return this.canActivateSprint(sprint);

      case 'complete':
        return this.canCompleteSprint(sprint);

      case 'cancel':
        return this.canCancelSprint(sprint);

    }

  }

  isLifecycleActionLoading(
    sprint: SprintSummary,
    action: SprintLifecycleAction
  ): boolean {

    return this.lifecycleLoading() &&
      this.lifecycleSprintId() === sprint.sprintId &&
      this.lifecycleAction() === action;

  }

  private getLifecycleSuccessMessage(
    action: SprintLifecycleAction
  ): string {

    switch (action) {

      case 'activate':
        return 'Sprint activé avec succès.';

      case 'complete':
        return 'Sprint terminé avec succès.';

      case 'cancel':
        return 'Sprint annulé avec succès.';

    }

  }

  toggleSprint(sprintId: number): void {

    this.expandedSprintId.update(
      current =>
        current === sprintId
          ? null
          : sprintId
    );

  }

  openSprint(sprint: SprintSummary): void {

    const workspace = this.workspace();

    if (
      !workspace ||
      !this.canOpenSprint(sprint) ||
      this.lifecycleBusy()
    ) {
      return;
    }

    void this.router.navigate([
      '/workspace',
      workspace.espaceId,
      'sprints',
      sprint.sprintId,
      'dashboard'
    ]);

  }

  onSearch(event: Event): void {

    this.searchTerm.set(
      (event.target as HTMLInputElement).value
    );

  }

  onStatusFilter(event: Event): void {

    this.statusFilter.set(
      (event.target as HTMLSelectElement).value
    );

  }

  clearSearch(): void {

    this.searchTerm.set('');

  }

  resetFilters(): void {

    this.searchTerm.set('');
    this.statusFilter.set('ALL');

  }

  planningLabel(status: string): string {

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

  planningClass(status: string): string {

    switch (status) {

      case 'SELECTIONNEE':
        return 'planning-selected';

      case 'ESTIMEE':
        return 'planning-estimated';

      case 'RETIREE':
        return 'planning-removed';

      default:
        return 'planning-default';

    }

  }

  sprintStatus(status: string): string {

    switch (status) {

      case 'ACTIF':
      case 'ACTIVE':
        return 'En cours';

      case 'PLANIFIE':
        return 'Planifié';

      case 'TERMINE':
        return 'Terminé';

      case 'ANNULE':
        return 'Annulé';

      default:
        return status;

    }

  }

  getCapacityUsage(
    sprint: SprintSummary
  ): number | null {

    const capacity = sprint.capacite;

    if (capacity == null) {
      return null;
    }

    if (capacity <= 0) {
      return 0;
    }

    return (
      sprint.totalStoryPoints / capacity
    ) * 100;

  }

  getCapacityBarValue(
    sprint: SprintSummary
  ): number {

    const usage = this.getCapacityUsage(sprint);

    if (usage === null) {
      return 0;
    }

    return Math.min(
      100,
      Math.max(0, usage)
    );

  }

  isOverCapacity(sprint: SprintSummary): boolean {

    return sprint.capacite != null &&
      sprint.totalStoryPoints > sprint.capacite;

  }

  isOverdue(sprint: SprintSummary): boolean {

    if (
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

  }

  canEditSprint(sprint: SprintSummary): boolean {

    return this.canCreateSprint() &&
      (
        sprint.statut === 'PLANIFIE' ||
        sprint.statut === 'ACTIF'
      );

  }

  canActivateSprint(sprint: SprintSummary): boolean {

    return this.canCreateSprint() &&
      sprint.statut === 'PLANIFIE' &&
      !this.hasActiveSprint();

  }

  canCompleteSprint(sprint: SprintSummary): boolean {

    return this.canCreateSprint() &&
      sprint.statut === 'ACTIF';

  }

  canCancelSprint(sprint: SprintSummary): boolean {

    return this.canCreateSprint() &&
      (
        sprint.statut === 'PLANIFIE' ||
        sprint.statut === 'ACTIF'
      );

  }

  canOpenSprint(sprint: SprintSummary): boolean {

    return sprint.statut !== 'PLANIFIE' ||
      this.canCreateSprint();

  }

}