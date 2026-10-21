import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  Component,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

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

interface UserStory {
  userStoryId: number;
  titre: string;
  description: string;
  priorite: 'FAIBLE' | 'MOYENNE' | 'HAUTE';
  storyPoints: number;
  sprints: SprintHistory[];
}

interface ProductBacklog {
  espaceId: number;
  nom: string;
  userStories: UserStory[];
}

@Component({
  selector: 'app-workspace-backlog-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './workspace-backlog-page.component.html',
  styleUrl: './workspace-backlog-page.component.css'
})
export class WorkspaceBacklogPageComponent implements OnInit {

  private readonly API_URL =
    'http://localhost:8080/api/product-backlogs/espace';

  private readonly http = inject(HttpClient);

  private readonly route = inject(ActivatedRoute);

  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap
  });

  /**
   * Id of the workspace (Espace) currently opened in the URL.
   *
   * The backlog is loaded from this id, never from a fixed one.
   */
  readonly espaceId = computed(() => {
    const rawId = this.routeParams().get('espaceId');
    const id = Number(rawId);

    return rawId === null || Number.isNaN(id) ? null : id;
  });

  backlog = signal<ProductBacklog | null>(null);

  searchTerm = signal('');
  selectedPriority = signal('ALL');

  expandedStoryId = signal<number | null>(null);

  openPokerStoryId = signal<number | null>(null);
  openDailyStoryId = signal<number | null>(null);

  loading = signal(true);
  error = signal(false);

  filteredStories = computed(() => {

    const data = this.backlog();

    if (!data) {
      return [];
    }

    const search = this.searchTerm()
      .trim()
      .toLowerCase();

    const priority = this.selectedPriority();

    return data.userStories.filter(story => {

      const matchesSearch =
        !search ||
        story.titre.toLowerCase().includes(search) ||
        story.description.toLowerCase().includes(search);

      const matchesPriority =
        priority === 'ALL' ||
        story.priorite === priority;

      return matchesSearch && matchesPriority;
    });
  });

  constructor(
  ) {}

  ngOnInit(): void {
    this.loadBacklog();
  }

  loadBacklog(): void {

    const espaceId = this.espaceId();

    if (espaceId === null) {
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
          this.backlog.set(data);
          this.loading.set(false);
        },

        error: error => {
          console.error('Erreur lors du chargement du backlog', error);

          this.error.set(true);
          this.loading.set(false);
        }
      });
  }

  toggleStory(storyId: number): void {

    this.closePopovers();

    if (this.expandedStoryId() === storyId) {
      this.expandedStoryId.set(null);
    } else {
      this.expandedStoryId.set(storyId);
    }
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

  getLatestEstimation(story: UserStory): number | null {

    if (!story.sprints?.length) {
      return null;
    }

    const estimated = story.sprints
      .map(sprint => sprint.estimationFinale)
      .filter(
        (value): value is number =>
          value !== null &&
          value !== undefined
      );

    if (!estimated.length) {
      return null;
    }

    return estimated[estimated.length - 1];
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

      case 'HAUTE':
        return 'Haute';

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
        return 'priority-high';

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