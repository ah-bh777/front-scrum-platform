import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import { DatePipe } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

import { RetroService } from '../../../workspace-components/services/retro-service';

@Component({
  selector: 'app-workspace-retrospectives-page',
  standalone: true,
  imports: [
    DatePipe,
    MatCardModule,
    MatChipsModule,
    MatDividerModule,
    MatIconModule
  ],
  templateUrl: './workspace-retrospectives-page.html',
  styleUrl: './workspace-retrospectives-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceRetrospectivesPage {

  readonly retroService = inject(RetroService);

  readonly retro = computed(() =>
    this.retroService.session()
  );

  readonly noRetro = computed(() =>
    !this.retroService.loading() &&
    !this.retroService.error() &&
    this.retro() === null
  );

  readonly groupes = computed(() =>
    this.retro()?.groupes ?? []
  );

  readonly loading = computed(() =>
    this.retroService.loading()
  );

  readonly error = computed(() =>
    this.retroService.error()
  );


  // =====================================================
  // COLLAPSED GROUPS
  // =====================================================

  /**
   * IDs of groups that are currently expanded.
   */
  readonly expandedGroups =
    signal<Set<number>>(new Set());


  toggleGroup(groupId: number): void {

    this.expandedGroups.update(current => {

      const next = new Set(current);

      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }

      return next;

    });

  }


  isGroupExpanded(groupId: number): boolean {

    return this.expandedGroups().has(groupId);

  }


  constructor() {

    this.retroService.loadSession(1);

  }


  getStatusLabel(status: string): string {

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


  getPhaseLabel(phase: string): string {

    switch (phase) {

      case 'COLLECTE':
        return 'Collecte';

      case 'REVELATION':
        return 'Révélation';

      case 'GROUPEMENT':
        return 'Groupement';

      case 'VOTE':
        return 'Vote';

      case 'DISCUSSION':
        return 'Discussion';

      case 'ACTION_ITEMS':
        return 'Actions';

      case 'FERMEE':
        return 'Fermée';

      default:
        return phase;
    }
  }


  getTemplateLabel(template: string): string {

    switch (template) {

      case 'START_STOP_CONTINUE':
        return 'Start / Stop / Continue';

      case 'WHAT_WENT_WELL':
        return 'Ce qui s’est bien passé';

      case 'MAD_SAD_GLAD':
        return 'Mad / Sad / Glad';

      default:
        return template;
    }
  }


  getColumnLabel(type: string): string {

    switch (type) {

      case 'KEEP':
        return 'À conserver';

      case 'STOP':
        return 'À arrêter';

      case 'START':
        return 'À commencer';

      case 'CONTINUE':
        return 'À continuer';

      default:
        return type;
    }
  }

}