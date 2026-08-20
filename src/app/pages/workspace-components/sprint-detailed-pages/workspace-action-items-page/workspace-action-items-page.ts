import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';

import { DatePipe } from '@angular/common';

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

  // =====================================================
  // SERVICES
  // =====================================================

  readonly sprintService =
    inject(SprintService);

  readonly actionItemService =
    inject(ActionItemService);


  // =====================================================
  // SPRINT
  // =====================================================

  readonly sprint =
    computed(() =>
      this.sprintService.sprint()
    );


  // =====================================================
  // SEARCH
  // =====================================================

  readonly searchTerm =
    signal('');


  // =====================================================
  // LOADING / ERROR
  // =====================================================

  readonly loading =
    computed(() =>
      this.actionItemService.loading()
    );

  readonly error =
    computed(() =>
      this.actionItemService.error()
    );


  // =====================================================
  // ACTION ITEMS
  // =====================================================

  readonly actionItems =
    computed<ActionItem[]>(() =>
      this.actionItemService.data()?.actionItems ?? []
    );


  // =====================================================
  // BLOCKAGES
  // =====================================================

  readonly blockages =
    computed<Blockage[]>(() =>
      this.actionItemService.data()?.blockages ?? []
    );


  // =====================================================
  // FILTERED ACTION ITEMS
  // =====================================================

  readonly filteredActionItems =
    computed(() => {

      const term =
        this.searchTerm()
          .trim()
          .toLowerCase();

      if (!term) {
        return this.actionItems();
      }

      return this.actionItems()
        .filter(item => {

          const title =
            item.titre ?? '';

          const description =
            item.description ?? '';

          const assignee =
            this.getUserFullName(item.assigneA);

          const creator =
            this.getUserFullName(item.createur);

          return (
            title.toLowerCase().includes(term) ||
            description.toLowerCase().includes(term) ||
            assignee.toLowerCase().includes(term) ||
            creator.toLowerCase().includes(term)
          );

        });

    });


  // =====================================================
  // FILTERED BLOCKAGES
  // =====================================================

  readonly filteredBlockages =
    computed(() => {

      const term =
        this.searchTerm()
          .trim()
          .toLowerCase();

      if (!term) {
        return this.blockages();
      }

      return this.blockages()
        .filter(blockage => {

          const content =
            blockage.contenu ?? '';

          const participant =
            blockage.participant?.pseudo ?? '';

          const userName =
            this.getUserFullName(
              blockage.utilisateur
            );

          const storyTitle =
            blockage.userStory?.titre ?? '';

          return (
            content.toLowerCase().includes(term) ||
            participant.toLowerCase().includes(term) ||
            userName.toLowerCase().includes(term) ||
            storyTitle.toLowerCase().includes(term)
          );

        });

    });


  // =====================================================
  // COUNTS
  // =====================================================

  readonly totalActionItems =
    computed(() =>
      this.filteredActionItems().length
    );

  readonly totalBlockages =
    computed(() =>
      this.filteredBlockages().length
    );

  readonly totalItems =
    computed(() =>
      this.totalActionItems() +
      this.totalBlockages()
    );


  // =====================================================
  // LOAD DATA
  // =====================================================

  constructor() {

    effect(() => {

      const sprint =
        this.sprint();

      const sprintId =
        sprint?.sprintId;

      if (!sprintId) {
        return;
      }

      this.actionItemService
        .loadActionItems(sprintId);

    });

  }


  // =====================================================
  // SEARCH
  // =====================================================

  setSearchTerm(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;

    this.searchTerm.set(
      input.value
    );

  }


  resetFilters(): void {

    this.searchTerm.set('');

  }


  // =====================================================
  // USER NAME
  // =====================================================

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

    return `
      ${user.prenom ?? ''}
      ${user.nom ?? ''}
    `
      .trim()
      .replace(/\s+/g, ' ');

  }


  // =====================================================
  // ACTION ITEM STATUS LABEL
  // =====================================================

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


  // =====================================================
  // ACTION ITEM STATUS ICON
  // =====================================================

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


  // =====================================================
  // ACTION ITEM STATUS CLASS
  // =====================================================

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


  // =====================================================
  // DEADLINE
  // =====================================================

  isOverdue(
    echeance: string | null | undefined
  ): boolean {

    if (!echeance) {
      return false;
    }

    const deadline =
      new Date(echeance);

    const today =
      new Date();

    today.setHours(
      0,
      0,
      0,
      0
    );

    return deadline < today;

  }


  // =====================================================
  // BLOCKAGE PARTICIPANT
  // =====================================================

  getBlockageName(
    blockage: Blockage
  ): string {

    if (blockage.participant?.pseudo) {
      return blockage.participant.pseudo;
    }

    return this.getUserFullName(
      blockage.utilisateur
    );

  }


  // =====================================================
  // BLOCKAGE INITIAL
  // =====================================================

  getBlockageInitial(
    blockage: Blockage
  ): string {

    const name =
      this.getBlockageName(blockage);

    return name
      .charAt(0)
      .toUpperCase();

  }


  // =====================================================
  // SESSION STATUS
  // =====================================================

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