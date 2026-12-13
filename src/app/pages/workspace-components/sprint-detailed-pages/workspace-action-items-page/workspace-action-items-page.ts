
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  afterNextRender,
  Injector,
  DestroyRef
} from '@angular/core';

import { DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

import { SprintService } from '../../../workspace-components/services/SprintService';
import { ActionItemService } from '../../../workspace-components/services/action-item-service';

import {
  ActionItem,
  Blockage
} from '../../../workspace-components/models/sprint/action-item';

@Component({
  selector: 'app-workspace-action-items-page',
  standalone: true,
  imports: [
    DatePipe,
    MatCardModule,
    MatDividerModule,
    MatIconModule
  ],
  templateUrl: './workspace-action-items-page.html',
  styleUrl: './workspace-action-items-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceActionItemsPage {

  private readonly route = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  readonly sprintService = inject(SprintService);
  readonly actionItemService = inject(ActionItemService);

  readonly sprint = computed(() =>
    this.sprintService.sprint()
  );

  readonly searchTerm = signal('');

  readonly selectedActionItemId = signal<number | null>(null);

  readonly loading = computed(() =>
    this.actionItemService.loading()
  );

  readonly error = computed(() =>
    this.actionItemService.error()
  );

  readonly actionItems = computed<ActionItem[]>(() =>
    this.actionItemService.data()?.actionItems ?? []
  );

  readonly blockages = computed<Blockage[]>(() =>
    this.actionItemService.data()?.blockages ?? []
  );

  readonly selectedActionItem = computed(() => {
    const id = this.selectedActionItemId();

    if (id === null) {
      return null;
    }

    return this.actionItems().find(item => item.id === id) ?? null;
  });

  readonly actionItemNotFound = computed(() => {
    const id = this.selectedActionItemId();

    return (
      id !== null &&
      !this.loading() &&
      !this.error() &&
      this.actionItemService.data() !== null &&
      this.selectedActionItem() === null
    );
  });

  readonly filteredActionItems = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    if (!term) {
      return this.actionItems();
    }

    return this.actionItems().filter(item => {
      const title = item.titre ?? '';
      const description = item.description ?? '';
      const assignee = this.getUserFullName(item.assigneA);
      const creator = this.getUserFullName(item.createur);

      return (
        title.toLowerCase().includes(term) ||
        description.toLowerCase().includes(term) ||
        assignee.toLowerCase().includes(term) ||
        creator.toLowerCase().includes(term)
      );
    });
  });

  readonly filteredBlockages = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    if (!term) {
      return this.blockages();
    }

    return this.blockages().filter(blockage => {
      const content = blockage.contenu ?? '';
      const participant = blockage.participant?.pseudo ?? '';
      const userName = this.getUserFullName(blockage.utilisateur);
      const storyTitle = blockage.userStory?.titre ?? '';

      return (
        content.toLowerCase().includes(term) ||
        participant.toLowerCase().includes(term) ||
        userName.toLowerCase().includes(term) ||
        storyTitle.toLowerCase().includes(term)
      );
    });
  });

  readonly totalActionItems = computed(() =>
    this.filteredActionItems().length
  );

  readonly totalBlockages = computed(() =>
    this.filteredBlockages().length
  );

  readonly totalItems = computed(() =>
    this.totalActionItems() + this.totalBlockages()
  );

  constructor() {
    effect(() => {
      const sprintId = this.sprint()?.sprintId;

      if (!sprintId) {
        return;
      }

      this.actionItemService.loadActionItems(sprintId);
    });

    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        const rawId = params.get('actionItemId');
        const id = rawId === null ? null : Number(rawId);

        this.selectedActionItemId.set(
          id !== null && Number.isSafeInteger(id) && id > 0
            ? id
            : null
        );

        this.searchTerm.set('');
      });

    effect(() => {
      const item = this.selectedActionItem();

      if (!item || this.loading()) {
        return;
      }

      afterNextRender(() => {
        const element = document.getElementById(
          `action-item-${item.id}`
        );

        if (!(element instanceof HTMLDetailsElement)) {
          return;
        }

        element.open = true;

        element.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });

        element.classList.remove('notification-selected');

        void element.offsetWidth;

        element.classList.add('notification-selected');

        element.addEventListener(
          'animationend',
          event => {
            if (event.animationName === 'action-item-highlight') {
              element.classList.remove('notification-selected');
            }
          },
          { once: true }
        );
      }, { injector: this.injector });
    });
  }

  setSearchTerm(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  resetFilters(): void {
    this.searchTerm.set('');
  }

  getUserFullName(
    user:
      | {
          nom?: string | null;
          prenom?: string | null;
        }
      | null
      | undefined
  ): string {
    if (!user) {
      return '';
    }

    return `${user.prenom ?? ''} ${user.nom ?? ''}`
      .trim()
      .replace(/\s+/g, ' ');
  }

  getActionItemStatusLabel(
    status: string | null | undefined
  ): string {
    switch (status) {
      case 'A_FAIRE':
      case 'TODO':
        return 'À faire';

      case 'EN_COURS':
      case 'IN_PROGRESS':
        return 'En cours';

      case 'TERMINE':
      case 'DONE':
        return 'Terminée';

      case 'ANNULE':
      case 'CANCELLED':
        return 'Annulée';

      default:
        return status ?? 'Non défini';
    }
  }

  getActionItemStatusIcon(
    status: string | null | undefined
  ): string {
    switch (status) {
      case 'A_FAIRE':
      case 'TODO':
        return 'radio_button_unchecked';

      case 'EN_COURS':
      case 'IN_PROGRESS':
        return 'pending';

      case 'TERMINE':
      case 'DONE':
        return 'check_circle';

      case 'ANNULE':
      case 'CANCELLED':
        return 'cancel';

      default:
        return 'help_outline';
    }
  }

  getActionItemStatusClass(
    status: string | null | undefined
  ): string {
    switch (status) {
      case 'A_FAIRE':
      case 'TODO':
        return 'todo';

      case 'EN_COURS':
      case 'IN_PROGRESS':
        return 'in-progress';

      case 'TERMINE':
      case 'DONE':
        return 'done';

      case 'ANNULE':
      case 'CANCELLED':
        return 'cancelled';

      default:
        return 'unknown';
    }
  }

  isOverdue(
    echeance: string | null | undefined
  ): boolean {
    if (!echeance) {
      return false;
    }

    const deadline = new Date(echeance);
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    return deadline < today;
  }

  getBlockageName(blockage: Blockage): string {
    if (blockage.participant?.pseudo) {
      return blockage.participant.pseudo;
    }

    return this.getUserFullName(blockage.utilisateur);
  }

  getBlockageInitial(blockage: Blockage): string {
    const name = this.getBlockageName(blockage);

    return name.charAt(0).toUpperCase();
  }

  getSessionStatusLabel(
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
        return status ?? '';
    }
  }
}
