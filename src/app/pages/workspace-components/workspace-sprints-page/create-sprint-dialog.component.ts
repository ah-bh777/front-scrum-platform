import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  HttpClient,
  HttpErrorResponse
} from '@angular/common/http';

import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import {
  SprintService,
  SprintCreateRequest
} from '../services/SprintService';

interface SprintDialogData {
  espaceId: number;
}

interface BacklogStory {
  id: number;
  titre: string;
  description?: string | null;
  priorite: string;
  storyPoints?: number | null;
  espaceId?: number;
}

@Component({
  selector: 'app-create-sprint-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './create-sprint-dialog.component.html',
  styleUrl: './create-sprint-dialog.component.css'
})
export class CreateSprintDialogComponent {

  private readonly http = inject(HttpClient);

  private readonly router = inject(Router);

  private readonly sprintService = inject(SprintService);

  private readonly destroyRef = inject(DestroyRef);

  private readonly dialogRef = inject(
    MatDialogRef<CreateSprintDialogComponent>
  );

  private readonly snackBar = inject(MatSnackBar);

  readonly data = inject<SprintDialogData>(MAT_DIALOG_DATA);

  titre = '';

  objectif = '';

  readonly stories = signal<BacklogStory[]>([]);

  readonly selectedIds = signal<Set<number>>(new Set());

  readonly searchTerm = signal('');

  readonly loading = signal(true);

  readonly saving = signal(false);

  readonly loadError = signal(false);

  readonly selectedCount = computed(() =>
    this.selectedIds().size
  );

  readonly hasStories = computed(() =>
    this.stories().length > 0
  );

  readonly isBacklogEmpty = computed(() =>
    !this.loading() &&
    !this.loadError() &&
    !this.hasStories()
  );

  readonly filteredStories = computed(() => {

    const search = this.searchTerm()
      .trim()
      .toLowerCase();

    if (!search) {
      return this.stories();
    }

    return this.stories().filter(story =>
      story.titre.toLowerCase().includes(search) ||
      (story.description ?? '')
        .toLowerCase()
        .includes(search) ||
      story.priorite.toLowerCase().includes(search)
    );

  });

  get canSubmit(): boolean {

    return (
      this.titre.trim().length > 0 &&
      this.titre.trim().length <= 150 &&
      Number.isSafeInteger(this.data.espaceId) &&
      this.data.espaceId > 0 &&
      this.selectedCount() > 0 &&
      !this.loading() &&
      !this.loadError() &&
      !this.saving()
    );

  }

  constructor() {
    this.loadStories();
  }

  loadStories(): void {

    if (this.saving()) {
      return;
    }

    this.loading.set(true);
    this.loadError.set(false);

    this.http.get<BacklogStory[]>(
      `http://localhost:8080/api/user-stories/espace/${this.data.espaceId}`
    ).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => {
        this.loading.set(false);
      })

    ).subscribe({

      next: stories => {

        const availableStories = stories.filter(story =>
          Number.isSafeInteger(story.id) &&
          story.id > 0 &&
          (
            story.espaceId == null ||
            story.espaceId === this.data.espaceId
          )
        );

        this.stories.set(availableStories);

        const availableIds = new Set(
          availableStories.map(story => story.id)
        );

        this.selectedIds.update(ids =>
          new Set(
            [...ids].filter(id =>
              availableIds.has(id)
            )
          )
        );

      },

      error: () => {

        this.stories.set([]);
        this.selectedIds.set(new Set());
        this.loadError.set(true);

        this.snackBar.open(
          'Impossible de charger les User Stories.',
          'Fermer',
          {
            duration: 5000
          }
        );

      }

    });

  }

  onSearch(value: string): void {

    this.searchTerm.set(value);

  }

  clearSearch(): void {

    this.searchTerm.set('');

  }

  isSelected(id: number): boolean {

    return this.selectedIds().has(id);

  }

  toggleStory(
    id: number,
    checked: boolean
  ): void {

    if (
      this.saving() ||
      this.loading() ||
      !this.stories().some(story => story.id === id)
    ) {
      return;
    }

    this.selectedIds.update(current => {

      const next = new Set(current);

      if (checked) {

        next.add(id);

      } else {

        next.delete(id);

      }

      return next;

    });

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
        return '';

    }

  }

  goToBacklog(): void {

    if (this.saving()) {
      return;
    }

    this.dialogRef.close(false);

    void this.router.navigate([
      '/workspace',
      this.data.espaceId,
      'backlog'
    ]);

  }

  create(): void {

    if (!this.canSubmit) {
      return;
    }

    const request: SprintCreateRequest = {
      titre: this.titre.trim(),
      objectif: this.objectif.trim() || null,
      espaceId: this.data.espaceId,
      userStoryIds: [...this.selectedIds()]
    };

    this.saving.set(true);
    this.dialogRef.disableClose = true;

    this.sprintService.createSprint(request).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => {

        this.saving.set(false);
        this.dialogRef.disableClose = false;

      })

    ).subscribe({

      next: () => {

        this.dialogRef.close(true);

      },

      error: (error: HttpErrorResponse) => {

        this.snackBar.open(
          this.sprintService.getErrorMessage(error),
          'Fermer',
          {
            duration: 5000
          }
        );

      }

    });

  }

}