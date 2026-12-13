import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { finalize, switchMap, map } from 'rxjs';

import { SprintService } from '../services/SprintService';

import { SprintSummary } from '../models/sprint/sprint-summary.model';

import {
  SprintDetails,
  SprintUserStory,
  SprintUpdateRequest
} from '../models/sprint/sprint-details.model';

interface BacklogStory {
  id: number;
  titre: string;
  description?: string | null;
  priorite: string;
  storyPoints?: number | null;
  espaceId?: number;
}

function workingDaysValidator(
  control: AbstractControl
): ValidationErrors | null {

  const value = control.value;

  if (value === null || value === undefined) {
    return null;
  }

  if (!Number.isSafeInteger(value)) {
    return { integer: true };
  }

  return null;

}

@Component({
  selector: 'app-edit-sprint-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatProgressBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './edit-sprint-dialog.component.html',
  styleUrl: './edit-sprint-dialog.component.css'
})
export class EditSprintDialogComponent {

  readonly dialogRef = inject(
    MatDialogRef<EditSprintDialogComponent, SprintDetails>
  );

  readonly data = inject<SprintSummary>(MAT_DIALOG_DATA);

  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly sprintService = inject(SprintService);
  private readonly destroyRef = inject(DestroyRef);

  readonly minimumDuration = 7;

  readonly sprint = signal<SprintDetails | null>(null);

  readonly backlogStories = signal<BacklogStory[]>([]);

  readonly loading = signal(true);
  readonly saving = signal(false);

  readonly loadError = signal('');
  readonly errorMessage = signal('');

  readonly showBacklog = signal(false);
  readonly searchTerm = signal('');

  readonly userStoryIdsToAdd = signal<Set<number>>(
    new Set()
  );

  readonly sprintUserStoryIdsToRetire = signal<Set<number>>(
    new Set()
  );

  readonly sprintUserStoryIdsToRestore = signal<Set<number>>(
    new Set()
  );

  readonly form = this.fb.group({
    titre: this.fb.nonNullable.control(
      this.data.titre,
      [
        Validators.required,
        Validators.maxLength(120),
        Validators.pattern(/\S/)
      ]
    ),

    objectif: this.fb.nonNullable.control(
      this.data.objectif ?? ''
    ),

    dureeJours: this.fb.control<number | null>(
      this.data.dureeJours ?? null,
      [
        Validators.min(this.minimumDuration),
        workingDaysValidator
      ]
    )
  });

  readonly isPlanned = computed(() =>
    this.sprint()?.statut === 'PLANIFIE'
  );

  readonly isActive = computed(() =>
    this.sprint()?.statut === 'ACTIF'
  );

  readonly isEditableStatus = computed(() =>
    this.isPlanned() || this.isActive()
  );

  readonly canEdit = computed(() =>
    this.isEditableStatus() &&
    !this.loading() &&
    !this.saving() &&
    !this.loadError()
  );

  readonly originalStories = computed(() =>
    this.sprint()?.userStories ?? []
  );

  readonly currentStories = computed(() => {

    const retiredIds = this.sprintUserStoryIdsToRetire();
    const restoredIds = this.sprintUserStoryIdsToRestore();

    return this.originalStories().map(story => {

      let planningStatus = story.planningStatus;

      if (retiredIds.has(story.sprintUserStoryId)) {
        planningStatus = 'RETIREE';
      }

      if (restoredIds.has(story.sprintUserStoryId)) {
        planningStatus = 'SELECTIONNEE';
      }

      return {
        ...story,
        planningStatus
      };

    });

  });

  readonly activeStories = computed(() =>
    this.currentStories().filter(
      story => story.planningStatus !== 'RETIREE'
    )
  );

  readonly retiredStories = computed(() =>
    this.currentStories().filter(
      story => story.planningStatus === 'RETIREE'
    )
  );

  readonly availableStories = computed(() => {

    const associatedIds = new Set(
      this.originalStories().map(
        story => story.userStoryId
      )
    );

    return this.backlogStories().filter(
      story => !associatedIds.has(story.id)
    );

  });

  readonly filteredBacklogStories = computed(() => {

    const search = this.searchTerm()
      .trim()
      .toLowerCase();

    return this.availableStories().filter(story => {

      if (!search) {
        return true;
      }

      return (
        story.titre.toLowerCase().includes(search) ||
        story.description?.toLowerCase().includes(search) ||
        this.priorityLabel(story.priorite)
          .toLowerCase()
          .includes(search)
      );

    });

  });

  readonly addedStories = computed(() => {

    const selectedIds = this.userStoryIdsToAdd();

    return this.availableStories().filter(
      story => selectedIds.has(story.id)
    );

  });

  readonly addedCount = computed(() =>
    this.userStoryIdsToAdd().size
  );

  readonly retiredCount = computed(() =>
    this.sprintUserStoryIdsToRetire().size
  );

  readonly restoredCount = computed(() =>
    this.sprintUserStoryIdsToRestore().size
  );

  readonly pendingChangesCount = computed(() =>
    this.addedCount() +
    this.retiredCount() +
    this.restoredCount()
  );

  readonly activeStoryCount = computed(() =>
    this.activeStories().length +
    this.addedStories().length
  );

  readonly hasValidStorySelection = computed(() =>
    this.activeStoryCount() > 0
  );

  readonly canRemoveStory = computed(() =>
    this.canEdit() &&
    this.activeStoryCount() > 1
  );

  readonly totalStoryCount = computed(() =>
    this.originalStories().length +
    this.addedStories().length
  );

  readonly maximumCapacity = computed(() =>
    this.sprint()?.capaciteMax ?? null
  );

  readonly occupiedPoints = computed(() => {

    const existingPoints = this.activeStories().reduce(
      (total, story) =>
        total + (story.estimationFinale ?? 0),
      0
    );

    const addedPoints = this.addedStories().reduce(
      (total, story) =>
        total + (story.storyPoints ?? 0),
      0
    );

    return existingPoints + addedPoints;

  });

  readonly remainingCapacity = computed(() => {

    const capacity = this.maximumCapacity();

    return capacity === null
      ? null
      : capacity - this.occupiedPoints();

  });

  readonly capacityUsage = computed(() => {

    const capacity = this.maximumCapacity();

    if (capacity === null) {
      return null;
    }

    if (capacity <= 0) {
      return 0;
    }

    return (this.occupiedPoints() / capacity) * 100;

  });

  readonly capacityBarValue = computed(() => {

    const usage = this.capacityUsage();

    return usage === null
      ? 0
      : Math.min(100, Math.max(0, usage));

  });

  readonly isOverCapacity = computed(() => {

    const remaining = this.remainingCapacity();

    return remaining !== null && remaining < 0;

  });

  constructor() {
    this.loadData();
  }

  loadData(): void {

    if (this.saving()) {
      return;
    }

    this.loading.set(true);
    this.loadError.set('');
    this.errorMessage.set('');

    this.sprintService
      .getSprintDetails(this.data.sprintId)
      .pipe(

        switchMap(sprint =>
          this.http.get<BacklogStory[]>(
            `http://localhost:8080/api/user-stories/espace/${sprint.espaceId}`
          ).pipe(
            map(stories => ({
              sprint,
              stories
            }))
          )
        ),

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false))

      )
      .subscribe({

        next: ({ sprint, stories }) => {

          this.sprint.set(sprint);

          this.backlogStories.set(
            stories.filter(story =>
              Number.isSafeInteger(story.id) &&
              story.id > 0 &&
              (
                story.espaceId == null ||
                story.espaceId === sprint.espaceId
              )
            )
          );

          this.form.reset({
            titre: sprint.titre,
            objectif: sprint.objectif ?? '',
            dureeJours: sprint.dureeJours ?? null
          });

          this.configureDurationValidators(sprint);

          this.userStoryIdsToAdd.set(new Set());
          this.sprintUserStoryIdsToRetire.set(new Set());
          this.sprintUserStoryIdsToRestore.set(new Set());

          this.searchTerm.set('');

          this.showBacklog.set(
            this.isEditableStatus() &&
            !this.hasValidStorySelection()
          );

          if (!this.isEditableStatus()) {

            this.form.disable();

            this.loadError.set(
              'Seuls les Sprints planifiés ou actifs peuvent être modifiés.'
            );

          } else {

            this.form.enable();

          }

        },

        error: (error: HttpErrorResponse) => {

          this.loadError.set(
            this.getErrorMessage(
              error,
              'Impossible de charger les informations du Sprint.'
            )
          );

        }

      });

  }

private configureDurationValidators(sprint: SprintDetails): void {
  const control = this.form.controls.dureeJours;

  if (sprint.statut === 'ACTIF') {
    control.setValidators([
      Validators.required,
      Validators.min(this.minimumDuration),
      workingDaysValidator
    ]);

    control.enable({ emitEvent: false });
  } else {
    control.clearValidators();
    control.disable({ emitEvent: false });
  }

  control.updateValueAndValidity({ emitEvent: false });
}

get durationChanged(): boolean {
  const sprint = this.sprint();

  if (!sprint || sprint.statut !== 'ACTIF') {
    return false;
  }

  return this.form.controls.dureeJours.value !==
    (sprint.dureeJours ?? null);
}

  toggleBacklog(): void {

    if (!this.canEdit()) {
      return;
    }

    this.showBacklog.update(value => !value);

    if (!this.showBacklog()) {
      this.searchTerm.set('');
    }

  }

  onSearch(event: Event): void {

    this.searchTerm.set(
      (event.target as HTMLInputElement).value
    );

  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  isSelected(id: number): boolean {
    return this.userStoryIdsToAdd().has(id);
  }

  toggleStory(id: number, checked: boolean): void {

    if (!this.canEdit()) {
      return;
    }

    if (!this.availableStories().some(
      story => story.id === id
    )) {
      return;
    }

    const next = new Set(this.userStoryIdsToAdd());

    if (checked) {

      next.add(id);

    } else {

      if (
        next.has(id) &&
        !this.canRemoveStory()
      ) {

        this.errorMessage.set(
          'Le Sprint doit contenir au moins une User Story non retirée.'
        );

        return;

      }

      next.delete(id);

    }

    this.userStoryIdsToAdd.set(next);
    this.errorMessage.set('');

  }

  removeAddedStory(id: number): void {

    this.toggleStory(id, false);

  }

  retireStory(story: SprintUserStory): void {

    if (!this.canEdit()) {
      return;
    }

    if (!this.canRemoveStory()) {

      this.errorMessage.set(
        'La dernière User Story du Sprint ne peut pas être retirée.'
      );

      return;

    }

    const original = this.originalStories().find(
      item =>
        item.sprintUserStoryId === story.sprintUserStoryId
    );

    if (!original) {
      return;
    }

    const id = original.sprintUserStoryId;

    if (!this.activeStories().some(
      item => item.sprintUserStoryId === id
    )) {
      return;
    }

    const retireIds = new Set(
      this.sprintUserStoryIdsToRetire()
    );

    const restoreIds = new Set(
      this.sprintUserStoryIdsToRestore()
    );

    if (original.planningStatus === 'RETIREE') {

      restoreIds.delete(id);

    } else {

      retireIds.add(id);
      restoreIds.delete(id);

    }

    this.sprintUserStoryIdsToRetire.set(retireIds);
    this.sprintUserStoryIdsToRestore.set(restoreIds);

    this.errorMessage.set('');

  }

  restoreStory(story: SprintUserStory): void {

    if (!this.canEdit()) {
      return;
    }

    const original = this.originalStories().find(
      item =>
        item.sprintUserStoryId === story.sprintUserStoryId
    );

    if (!original) {
      return;
    }

    const id = original.sprintUserStoryId;

    const retireIds = new Set(
      this.sprintUserStoryIdsToRetire()
    );

    const restoreIds = new Set(
      this.sprintUserStoryIdsToRestore()
    );

    if (original.planningStatus === 'RETIREE') {

      restoreIds.add(id);
      retireIds.delete(id);

    } else {

      retireIds.delete(id);

    }

    this.sprintUserStoryIdsToRetire.set(retireIds);
    this.sprintUserStoryIdsToRestore.set(restoreIds);

    this.errorMessage.set('');

  }

  isPendingRetirement(id: number): boolean {

    return this.sprintUserStoryIdsToRetire().has(id);

  }

  isPendingRestoration(id: number): boolean {

    return this.sprintUserStoryIdsToRestore().has(id);

  }

  priorityLabel(priority: string): string {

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
        return priority;

    }

  }

  priorityClass(priority: string): string {

    switch (priority) {

      case 'FAIBLE':
        return 'priority-low';

      case 'MOYENNE':
        return 'priority-medium';

      case 'HAUTE':
      case 'ELEVEE':
        return 'priority-high';

      case 'URGENTE':
      case 'CRITIQUE':
        return 'priority-critical';

      default:
        return 'priority-default';

    }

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

  get hasChanges(): boolean {

    const sprint = this.sprint();

    if (!sprint) {
      return false;
    }

    const values = this.form.getRawValue();

    return (
      values.titre.trim() !== sprint.titre ||
      values.objectif.trim() !== (sprint.objectif ?? '') ||
      this.durationChanged ||
      this.pendingChangesCount() > 0
    );

  }

  get canSubmit(): boolean {

    return (
      this.canEdit() &&
      this.form.valid &&
      this.hasValidStorySelection() &&
      this.hasChanges
    );

  }

  cancel(): void {

    if (this.saving()) {
      return;
    }

    this.dialogRef.close();

  }

  save(): void {

    if (!this.canEdit()) {
      return;
    }

    if (!this.hasValidStorySelection()) {

      this.errorMessage.set(
        'Le Sprint doit contenir au moins une User Story non retirée.'
      );

      this.showBacklog.set(true);

      return;

    }

    if (!this.canSubmit) {

      this.form.markAllAsTouched();

      return;

    }

    const sprint = this.sprint();

    if (!sprint) {
      return;
    }

    const values = this.form.getRawValue();

    const request: SprintUpdateRequest = {

      userStoryIdsToAdd: [
        ...this.userStoryIdsToAdd()
      ],

      sprintUserStoryIdsToRetire: [
        ...this.sprintUserStoryIdsToRetire()
      ],

      sprintUserStoryIdsToRestore: [
        ...this.sprintUserStoryIdsToRestore()
      ]

    };

    if (values.titre.trim() !== sprint.titre) {

      request.titre = values.titre.trim();

    }

    if (
      values.objectif.trim() !==
      (sprint.objectif ?? '')
    ) {

      request.objectif = values.objectif.trim();

    }

    if (
      this.durationChanged &&
      values.dureeJours !== null
    ) {

      request.dureeJours = values.dureeJours;

    }

    this.saving.set(true);
    this.errorMessage.set('');
    this.form.disable();
    this.dialogRef.disableClose = true;

    this.sprintService
      .updateSprint(sprint.sprintId, request)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.saving.set(false);
          this.form.enable();
          this.dialogRef.disableClose = false;

        })

      )
      .subscribe({

        next: updatedSprint => {

          this.dialogRef.close(updatedSprint);

        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Impossible de modifier le Sprint.'
            )
          );

        }

      });

  }

  private getErrorMessage(
    error: HttpErrorResponse,
    fallback: string
  ): string {

    const candidates = [
      error.error?.message,
      error.error?.detail,
      error.error?.reason
    ];

    const backendMessage = candidates.find(
      value =>
        typeof value === 'string' &&
        value.trim().length > 0
    );

    if (backendMessage) {
      return backendMessage;
    }

    switch (error.status) {

      case 400:
        return 'Les modifications du Sprint sont invalides.';

      case 401:
        return 'Votre session a expiré.';

      case 403:
        return 'Seul le Scrum Master peut modifier ce Sprint.';

      case 404:
        return 'Le Sprint ou une User Story est introuvable.';

      case 409:
        return 'Ces modifications sont incompatibles avec l’état actuel du Sprint.';

      case 0:
        return 'Impossible de contacter le serveur.';

      default:
        return fallback;

    }

  }

}