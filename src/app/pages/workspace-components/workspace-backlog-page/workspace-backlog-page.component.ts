
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import { AuthService } from '../../../auth/auth.service';
import { WorkspaceService } from '../../../workspaces/workspace.service';

interface Participant {
  participantId: number;
  pseudo: string;
  roleSession: string;
}

interface DailySession {
  sessionId: number;
  commenceA: string;
  termineA: string;
  type: string;
}

interface DailyHistory {
  dailyContentId: number;
  contenu: string;
  type: 'A_FAIRE' | 'EN_COURS' | 'TERMINEE' | 'BLOCKAGE' | 'A_TESTER';
  createdAt: string;
  participant: Participant;
  session: DailySession;
}

interface SprintHistory {
  sprintId: number;
  sprintTitre: string;
  estimationFinale: number | null;
  dailyHistory: DailyHistory[];
}

type PrioriteUserStory = 'FAIBLE' | 'MOYENNE' | 'ELEVEE' | 'CRITIQUE';

interface UserStory {
  userStoryId: number;
  titre: string;
  description: string;
  priorite: PrioriteUserStory;
  storyPoints: number | null;
  sprints: SprintHistory[];
}

interface ProductBacklog {
  espaceId: number;
  nom: string;
  userStories: UserStory[];
}

interface UserStoryResponse {
  id: number;
  titre: string;
  description: string | null;
  priorite: PrioriteUserStory;
  storyPoints: number | null;
  creeA: string;
  espaceId: number;
  productBacklogId: number;
}

interface UserStoryCreateRequest {
  titre: string;
  description?: string | null;
  priorite: PrioriteUserStory;
  storyPoints?: number | null;
}

interface UserStoryUpdateRequest {
  titre?: string;
  description?: string;
  priorite?: PrioriteUserStory;
  storyPoints?: number;
}

interface UserStoryForm {
  titre: string;
  description: string;
  priorite: PrioriteUserStory;
  storyPoints: number | null;
}

type FormMode = 'create' | 'edit';

@Component({
  selector: 'app-workspace-backlog-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './workspace-backlog-page.component.html',
  styleUrl: './workspace-backlog-page.component.css'
})
export class WorkspaceBacklogPageComponent {
  private readonly API_URL =
    'http://localhost:8080/api/product-backlogs/espace';

  private readonly USER_STORY_API_URL =
    'http://localhost:8080/api/user-stories';

  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly snackBar = inject(MatSnackBar);
  private readonly authService = inject(AuthService);
  private readonly workspaceService = inject(WorkspaceService);

  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap
  });

  readonly espaceId = computed(() => {
    const rawId = this.routeParams().get('espaceId');
    const id = Number(rawId);

    return rawId !== null && Number.isSafeInteger(id) && id > 0
      ? id
      : null;
  });

  private readonly permissionsLoadedForUserId = signal<number | null>(null);

  readonly currentWorkspaceRole = computed(() => {
    const espaceId = this.espaceId();
    const userId = this.authService.userId();

    if (
      espaceId === null ||
      userId === null ||
      this.permissionsLoadedForUserId() !== userId
    ) {
      return null;
    }

    return this.workspaceService.workspaces()
      .find(workspace => workspace.espaceId === espaceId)?.role ?? null;
  });

  readonly canManageUserStories = computed(() => {
    const role = this.currentWorkspaceRole();

    return role === 'PRODUCT_OWNER' || role === 'SCRUM_MASTER';
  });

  readonly backlog = signal<ProductBacklog | null>(null);
  readonly searchTerm = signal('');
  readonly selectedPriority = signal('ALL');
  readonly expandedStoryId = signal<number | null>(null);
  readonly openPokerStoryId = signal<number | null>(null);
  readonly openDailyStoryId = signal<number | null>(null);
  readonly loading = signal(true);
  readonly error = signal(false);

  readonly formOpen = signal(false);
  readonly formMode = signal<FormMode>('create');
  readonly editingStoryId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly deleteDialogOpen = signal(false);
  readonly storyPendingDeletion = signal<UserStory | null>(null);
  readonly formSubmitted = signal(false);

  readonly storyForm = signal<UserStoryForm>({
    titre: '',
    description: '',
    priorite: 'MOYENNE',
    storyPoints: null
  });

  readonly priorities: {
    value: PrioriteUserStory;
    label: string;
  }[] = [
    { value: 'FAIBLE', label: 'Faible' },
    { value: 'MOYENNE', label: 'Moyenne' },
    { value: 'ELEVEE', label: 'Élevée' },
    { value: 'CRITIQUE', label: 'Critique' }
  ];

  readonly filteredStories = computed(() => {
    const data = this.backlog();

    if (!data) {
      return [];
    }

    const search = this.searchTerm().trim().toLowerCase();
    const priority = this.selectedPriority();

    return data.userStories.filter(story => {
      const matchesSearch =
        !search ||
        story.titre.toLowerCase().includes(search) ||
        (story.description ?? '').toLowerCase().includes(search);

      const matchesPriority =
        priority === 'ALL' ||
        story.priorite === priority;

      return matchesSearch && matchesPriority;
    });
  });

  readonly totalStories = computed(() =>
    this.backlog()?.userStories.length ?? 0
  );

  readonly totalStoryPoints = computed(() =>
    (this.backlog()?.userStories ?? []).reduce(
      (total, story) => total + (story.storyPoints ?? 0),
      0
    )
  );

  readonly highPriorityCount = computed(() =>
    (this.backlog()?.userStories ?? []).filter(
      story => story.priorite === 'ELEVEE' || story.priorite === 'CRITIQUE'
    ).length
  );

  readonly estimatedStoriesCount = computed(() =>
    (this.backlog()?.userStories ?? []).filter(
      story => this.hasEstimation(story)
    ).length
  );

  readonly formTitle = computed(() =>
    this.formMode() === 'create'
      ? 'Nouvelle User Story'
      : 'Modifier la User Story'
  );

  readonly canSubmitForm = computed(() => {
    const form = this.storyForm();

    return (
      this.canManageUserStories() &&
      form.titre.trim().length > 0 &&
      form.priorite.length > 0 &&
      (
        form.storyPoints === null ||
        (
          Number.isInteger(form.storyPoints) &&
          form.storyPoints >= 0
        )
      ) &&
      !this.saving()
    );
  });

  readonly hasActiveDialog = computed(() =>
    this.formOpen() || this.deleteDialogOpen()
  );

  constructor() {
    effect(onCleanup => {
      const userId = this.authService.userId();

      untracked(() => {
        this.permissionsLoadedForUserId.set(null);
      });

      if (userId === null) {
        return;
      }

      const subscription = this.workspaceService
  .getUserWorkspaces()
  .subscribe({
          next: () => {
            this.permissionsLoadedForUserId.set(userId);
          },
          error: () => {
            this.permissionsLoadedForUserId.set(null);
            this.showMessage('Impossible de vérifier vos autorisations.');
          }
        });

      onCleanup(() => subscription.unsubscribe());
    });

    effect(onCleanup => {
      const espaceId = this.espaceId();

      untracked(() => {
        this.backlog.set(null);
        this.expandedStoryId.set(null);
        this.closePopovers();
        this.formOpen.set(false);
        this.editingStoryId.set(null);
        this.formSubmitted.set(false);
        this.deleteDialogOpen.set(false);
        this.storyPendingDeletion.set(null);
      });

      if (espaceId === null) {
        this.loading.set(false);
        this.error.set(true);
        return;
      }

      this.loading.set(true);
      this.error.set(false);

      const subscription = this.http
        .get<ProductBacklog>(`${this.API_URL}/${espaceId}`)
        .subscribe({
          next: data => {
            this.backlog.set(data);
            this.loading.set(false);
          },
          error: () => {
            this.error.set(true);
            this.loading.set(false);
          }
        });

      onCleanup(() => subscription.unsubscribe());
    });
  }

  loadBacklog(): void {
    const espaceId = this.espaceId();

    if (espaceId === null) {
      this.backlog.set(null);
      this.error.set(true);
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(false);

    this.http
      .get<ProductBacklog>(`${this.API_URL}/${espaceId}`)
      .subscribe({
        next: data => {
          if (this.espaceId() !== espaceId) {
            return;
          }

          this.backlog.set(data);
          this.loading.set(false);
        },
        error: () => {
          if (this.espaceId() !== espaceId) {
            return;
          }

          this.error.set(true);
          this.loading.set(false);
          this.showMessage('Impossible de charger le Product Backlog.');
        }
      });
  }

  toggleStory(storyId: number): void {
    this.closePopovers();

    this.expandedStoryId.update(current =>
      current === storyId ? null : storyId
    );
  }

  togglePoker(storyId: number, event?: Event): void {
    event?.stopPropagation();

    if (this.openPokerStoryId() === storyId) {
      this.openPokerStoryId.set(null);
    } else {
      this.openPokerStoryId.set(storyId);
      this.openDailyStoryId.set(null);
    }
  }

  toggleDaily(storyId: number, event?: Event): void {
    event?.stopPropagation();

    if (this.openDailyStoryId() === storyId) {
      this.openDailyStoryId.set(null);
    } else {
      this.openDailyStoryId.set(storyId);
      this.openPokerStoryId.set(null);
    }
  }

  closePopovers(): void {
    this.openPokerStoryId.set(null);
    this.openDailyStoryId.set(null);
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.selectedPriority.set('ALL');
  }

  openCreateForm(): void {
    if (!this.canManageUserStories() || this.saving() || this.deleting()) {
      return;
    }

    this.closePopovers();
    this.formMode.set('create');
    this.editingStoryId.set(null);
    this.formSubmitted.set(false);

    this.storyForm.set({
      titre: '',
      description: '',
      priorite: 'MOYENNE',
      storyPoints: null
    });

    this.formOpen.set(true);
  }

  openEditForm(story: UserStory): void {
    if (!this.canManageUserStories() || this.saving() || this.deleting()) {
      return;
    }

    this.closePopovers();
    this.formMode.set('edit');
    this.editingStoryId.set(story.userStoryId);
    this.formSubmitted.set(false);

    this.storyForm.set({
      titre: story.titre,
      description: story.description ?? '',
      priorite: story.priorite,
      storyPoints: story.storyPoints
    });

    this.formOpen.set(true);
  }

  closeForm(): void {
    if (this.saving()) {
      return;
    }

    this.formOpen.set(false);
    this.editingStoryId.set(null);
    this.formSubmitted.set(false);
  }

  updateFormTitle(value: string): void {
    this.storyForm.update(form => ({
      ...form,
      titre: value
    }));
  }

  updateFormDescription(value: string): void {
    this.storyForm.update(form => ({
      ...form,
      description: value
    }));
  }

  updateFormPriority(value: PrioriteUserStory): void {
    this.storyForm.update(form => ({
      ...form,
      priorite: value
    }));
  }

  updateFormStoryPoints(value: string | number | null): void {
    if (value === '' || value === null) {
      this.storyForm.update(form => ({
        ...form,
        storyPoints: null
      }));
      return;
    }

    this.storyForm.update(form => ({
      ...form,
      storyPoints: Number(value)
    }));
  }

  saveStory(): void {
    if (!this.canManageUserStories()) {
      return;
    }

    this.formSubmitted.set(true);

    if (!this.canSubmitForm()) {
      return;
    }

    const espaceId = this.espaceId();

    if (espaceId === null) {
      this.showMessage('Espace introuvable.');
      return;
    }

    const form = this.storyForm();

    const request: UserStoryCreateRequest = {
      titre: form.titre.trim(),
      description: form.description.trim(),
      priorite: form.priorite,
      storyPoints: form.storyPoints
    };

    this.saving.set(true);

    if (this.formMode() === 'create') {
      this.http
        .post<UserStoryResponse>(
          `${this.USER_STORY_API_URL}/espace/${espaceId}`,
          request
        )
        .pipe(finalize(() => this.saving.set(false)))
        .subscribe({
          next: () => {
            this.formOpen.set(false);
            this.formSubmitted.set(false);
            this.showMessage('User Story créée avec succès.');
            this.loadBacklog();
          },
          error: error => this.handleMutationError(error)
        });

      return;
    }

    const storyId = this.editingStoryId();

    if (storyId === null) {
      this.saving.set(false);
      return;
    }

    const updateRequest: UserStoryUpdateRequest = {
      titre: request.titre,
      description: request.description ?? '',
      priorite: request.priorite,
      ...(request.storyPoints !== null && request.storyPoints !== undefined
        ? { storyPoints: request.storyPoints }
        : {})
    };

    this.http
      .patch<UserStoryResponse>(
        `${this.USER_STORY_API_URL}/${storyId}`,
        updateRequest
      )
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: response => {
          if (response.espaceId !== espaceId) {
            this.showMessage('La User Story ne correspond pas à cet espace.');
            this.loadBacklog();
            return;
          }

          this.formOpen.set(false);
          this.editingStoryId.set(null);
          this.formSubmitted.set(false);
          this.showMessage('User Story modifiée avec succès.');
          this.loadBacklog();
        },
        error: error => this.handleMutationError(error)
      });
  }

  openDeleteDialog(story: UserStory): void {
    if (!this.canManageUserStories() || this.saving() || this.deleting()) {
      return;
    }

    this.closePopovers();
    this.storyPendingDeletion.set(story);
    this.deleteDialogOpen.set(true);
  }

  closeDeleteDialog(): void {
    if (this.deleting()) {
      return;
    }

    this.deleteDialogOpen.set(false);
    this.storyPendingDeletion.set(null);
  }

  confirmDelete(): void {
    const story = this.storyPendingDeletion();
    const espaceId = this.espaceId();

    if (
      !this.canManageUserStories() ||
      !story ||
      espaceId === null ||
      this.deleting()
    ) {
      return;
    }

    if (story.sprints?.length > 0) {
      this.showMessage(
        'Cette User Story est associée à un sprint et ne peut pas être supprimée.'
      );
      this.closeDeleteDialog();
      return;
    }

    this.deleting.set(true);

    this.http
      .delete<void>(
        `${this.USER_STORY_API_URL}/${story.userStoryId}`
      )
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.deleteDialogOpen.set(false);
          this.storyPendingDeletion.set(null);

          if (this.expandedStoryId() === story.userStoryId) {
            this.expandedStoryId.set(null);
          }

          this.showMessage('User Story supprimée avec succès.');
          this.loadBacklog();
        },
        error: error => {
          if (
            error instanceof HttpErrorResponse &&
            error.status === 409
          ) {
            this.showMessage(
              'Cette User Story ne peut pas être supprimée, car elle est associée à un sprint.'
            );
            return;
          }

          this.handleMutationError(error);
        }
      });
  }

  canDeleteStory(story: UserStory): boolean {
    return this.canManageUserStories() && !story.sprints?.length;
  }

  private handleMutationError(error: unknown): void {
    if (!(error instanceof HttpErrorResponse)) {
      this.showMessage('Une erreur inattendue est survenue.');
      return;
    }

    switch (error.status) {
      case 400:
        this.showMessage('Vérifiez les informations saisies.');
        break;
      case 401:
        this.showMessage('Votre session a expiré.');
        break;
      case 403:
        this.showMessage('Vous ne disposez pas des autorisations nécessaires.');
        break;
      case 404:
        this.showMessage('User Story introuvable.');
        break;
      case 409:
        this.showMessage(
          'Cette opération est impossible en raison de l’historique Scrum.'
        );
        break;
      default:
        this.showMessage('Une erreur est survenue. Veuillez réessayer.');
    }
  }

  private showMessage(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 4000,
      horizontalPosition: 'end',
      verticalPosition: 'bottom'
    });
  }

  getLatestEstimation(story: UserStory): number | null {
    if (!story.sprints?.length) {
      return null;
    }

    const estimated = story.sprints
      .map(sprint => sprint.estimationFinale)
      .filter(
        (value): value is number =>
          value !== null && value !== undefined
      );

    return estimated.length
      ? estimated[estimated.length - 1]
      : null;
  }

  hasEstimation(story: UserStory): boolean {
    return this.getLatestEstimation(story) !== null;
  }

  getAllDailies(story: UserStory): DailyHistory[] {
    if (!story.sprints?.length) {
      return [];
    }

    return story.sprints
      .flatMap(sprint => sprint.dailyHistory || [])
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }

  getDailyCount(story: UserStory): number {
    return this.getAllDailies(story).length;
  }

  hasDailies(story: UserStory): boolean {
    return this.getDailyCount(story) > 0;
  }

  priorityLabel(priority: string): string {
    switch (priority) {
      case 'FAIBLE':
        return 'Faible';
      case 'MOYENNE':
        return 'Moyenne';
      case 'ELEVEE':
        return 'Élevée';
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
      case 'ELEVEE':
        return 'priority-high';
      case 'CRITIQUE':
        return 'priority-critical';
      default:
        return 'priority-default';
    }
  }

  dailyTypeLabel(type: string): string {
    switch (type) {
      case 'A_FAIRE':
        return 'À faire';
      case 'EN_COURS':
        return 'En cours';
      case 'TERMINEE':
        return 'Terminée';
      case 'BLOCKAGE':
        return 'Blocage';
      case 'A_TESTER':
        return 'À tester';
      default:
        return type;
    }
  }

  dailyTypeClass(type: string): string {
    switch (type) {
      case 'A_FAIRE':
        return 'daily-todo';
      case 'EN_COURS':
        return 'daily-progress';
      case 'TERMINEE':
        return 'daily-done';
      case 'BLOCKAGE':
        return 'daily-blocked';
      case 'A_TESTER':
        return 'daily-testing';
      default:
        return 'daily-default';
    }
  }

  formatDailyDate(date: string): string {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(date));
  }

  formatDailyTime(date: string): string {
    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  }
}
