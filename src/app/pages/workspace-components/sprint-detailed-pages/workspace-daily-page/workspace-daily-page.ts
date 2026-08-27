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

import {
  Daily,
  DailyContent,
  DailyParticipant,
  DailySession,
  EtatExecution
} from '../../models/sprint/daily.model';

import { SprintService } from '../../services/SprintService';
import { DailyService } from '../../services/daily-service';


// =====================================================
// PARTICIPANT VIEW MODEL
// =====================================================

interface ParticipantView extends DailyParticipant {
  nom: string;
  prenom: string;
  email: string;
  dernierUpdate: string | null;
  contents: DailyContent[];
}


// =====================================================
// DAILY CONTENT TYPE
// =====================================================

type TypeDailyContent =
  | 'A_FAIRE'
  | 'EN_COURS'
  | 'TERMINEE'
  | 'BLOCKAGE'
  | 'A_TESTER';


// =====================================================
// COMPONENT
// =====================================================

@Component({
  selector: 'app-workspace-daily-page',

  standalone: true,

  imports: [
    DatePipe,
    MatCardModule,
    MatDividerModule,
    MatIconModule
  ],

  templateUrl: './workspace-daily-page.html',

  styleUrl: './workspace-daily-page.css',

  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceDailyPage {

  // =====================================================
  // SERVICES
  // =====================================================

  readonly sprintService = inject(SprintService);

  readonly dailyService = inject(DailyService);


  // =====================================================
  // SPRINT
  // =====================================================

  readonly sprint = computed(() =>
    this.sprintService.sprint()
  );


  // =====================================================
  // DAILY LIST
  //
  // IMPORTANT:
  //
  // These are the Dailies belonging to the Sprint.
  //
  // They are displayed FIRST.
  //
  // We do NOT automatically select one.
  // =====================================================

  readonly dailies = computed<Daily[]>(() => {

    return this.sprint()?.dailies ?? [];

  });


  // =====================================================
  // SELECTED DAILY ID
  // =====================================================

  readonly selectedDailyId =
    signal<number | null>(null);


  // =====================================================
  // SELECTED DAILY SESSION
  //
  // This is populated only AFTER clicking a Daily card.
  // =====================================================

  readonly daily = computed<DailySession | null>(() =>
    this.dailyService.session()
  );


  // =====================================================
  // DAILY CONTENTS
  // =====================================================

  readonly contents = computed<DailyContent[]>(() => {

    return this.daily()?.dailyContents ?? [];

  });


  // =====================================================
  // LOADING
  // =====================================================

  readonly loading = computed(() =>
    this.sprintService.loading() ||
    this.dailyService.loading()
  );


  // =====================================================
  // ERROR
  // =====================================================

  readonly error = computed<string | null>(() =>
    this.sprintService.error() ??
    this.dailyService.error()
  );


  // =====================================================
  // SEARCH
  // =====================================================

  readonly searchTerm =
    signal('');


  // =====================================================
  // ACTIVE CONTENT FILTER
  // =====================================================

  readonly activeFilter =
    signal<TypeDailyContent>('A_FAIRE');


  // =====================================================
  // OPEN PARTICIPANT
  //
  // Only one participant can be open at a time.
  // =====================================================

  readonly openParticipantId =
    signal<number | null>(null);


  // =====================================================
  // PARTICIPANTS
  // =====================================================

  readonly participants =
    computed<ParticipantView[]>(() => {

      const contents =
        this.contents();

      const map =
        new Map<number, ParticipantView>();


      for (const content of contents) {

        const participant =
          content.participant;


        if (!participant) {
          continue;
        }


        const participantId =
          participant.participantId;


        // ===============================================
        // CREATE PARTICIPANT
        // ===============================================

        if (!map.has(participantId)) {

          map.set(
            participantId,
            {
              participantId,

              pseudo:
                participant.pseudo ?? '',

              roleSession:
                participant.roleSession ?? '',

              nom:
                content.utilisateur?.nom ?? '',

              prenom:
                content.utilisateur?.prenom ?? '',

              email:
                content.utilisateur?.email ?? '',

              dernierUpdate:
                content.creeA ?? null,

              contents: []
            }
          );

        }


        // ===============================================
        // GET PARTICIPANT
        // ===============================================

        const current =
          map.get(participantId);

        if (!current) {
          continue;
        }


        // ===============================================
        // ADD CONTENT
        // ===============================================

        current.contents.push(content);


        // ===============================================
        // KEEP LATEST UPDATE
        // ===============================================

        if (
          content.creeA &&
          (
            !current.dernierUpdate ||
            new Date(content.creeA) >
            new Date(current.dernierUpdate)
          )
        ) {

          current.dernierUpdate =
            content.creeA;

        }

      }


      return Array.from(
        map.values()
      );

    });


  // =====================================================
  // FILTERED PARTICIPANTS
  // =====================================================

  readonly filteredParticipants =
    computed<ParticipantView[]>(() => {

      const term =
        this.searchTerm()
          .trim()
          .toLowerCase();


      const participants =
        this.participants();


      if (!term) {
        return participants;
      }


      return participants.filter(
        (participant: ParticipantView) => {

          const fullName = `
            ${participant.pseudo}
            ${participant.prenom}
            ${participant.nom}
            ${participant.roleSession}
            ${participant.email}
          `
            .trim()
            .toLowerCase();


          return fullName.includes(term);

        }
      );

    });


  // =====================================================
  // CONSTRUCTOR
  // =====================================================

  constructor() {

    /*
     * Load the Sprint details.
     *
     * The parent workspace route should provide
     * the SprintService with the sprint.
     *
     * We intentionally DO NOT load a Daily here.
     *
     * The user must first see:
     *
     *   Daily 1
     *   Daily 2
     *
     * and choose one.
     */
  }


  // =====================================================
  // LOAD SPRINT
  //
  // This method can be called by the page when the
  // sprint ID is available from the route.
  // =====================================================

  loadSprint(sprintId: number): void {

    if (!sprintId || Number.isNaN(sprintId)) {

      console.error(
        'Invalid sprint ID:',
        sprintId
      );

      return;

    }


    this.sprintService.loadSprint(
      sprintId
    );

  }


  // =====================================================
  // SELECT DAILY
  // =====================================================

  selectDaily(
    sessionId: number
  ): void {

    if (!sessionId) {
      return;
    }


    // ===============================================
    // Remember selected Daily
    // ===============================================

    this.selectedDailyId.set(
      sessionId
    );


    // ===============================================
    // Reset Daily UI
    // ===============================================

    this.searchTerm.set('');

    this.activeFilter.set(
      'A_FAIRE'
    );

    this.openParticipantId.set(
      null
    );


    // ===============================================
    // Load actual Daily session
    // ===============================================

    this.dailyService.loadSession(
      sessionId
    );

  }


  // =====================================================
  // BACK TO DAILY SELECTION
  // =====================================================

  backToDailySelection(): void {

    this.selectedDailyId.set(
      null
    );


    this.dailyService.session.set(
      null
    );


    this.searchTerm.set('');

    this.activeFilter.set(
      'A_FAIRE'
    );

    this.openParticipantId.set(
      null
    );

  }


  // =====================================================
  // CHECK IF DAILY IS SELECTED
  // =====================================================

  isDailySelected(
    sessionId: number
  ): boolean {

    return this.selectedDailyId() ===
      sessionId;

  }


  // =====================================================
  // DAILY STATUS LABEL
  // =====================================================

  getDailyStatusLabel(
    status: string
  ): string {

    switch (status) {

      case 'ACTIVE':
        return 'Active';

      case 'TERMINEE':
        return 'Terminée';

      case 'PLANNED':
        return 'Planifiée';

      case 'CANCELLED':
        return 'Annulée';

      case 'CLOSED':
        return 'Fermée';

      default:
        return status;

    }

  }


  // =====================================================
  // DAILY STATUS ICON
  // =====================================================

  getDailyStatusIcon(
    status: string
  ): string {

    switch (status) {

      case 'ACTIVE':
        return 'play_circle';

      case 'TERMINEE':
        return 'check_circle';

      case 'PLANNED':
        return 'schedule';

      case 'CANCELLED':
        return 'cancel';

      case 'CLOSED':
        return 'lock';

      default:
        return 'today';

    }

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


  // =====================================================
  // RESET SEARCH
  // =====================================================

  resetFilters(): void {

    this.searchTerm.set('');

  }


  // =====================================================
  // PARTICIPANT OPEN / CLOSE
  // =====================================================

  isParticipantOpen(
    participantId: number
  ): boolean {

    return this.openParticipantId() ===
      participantId;

  }


  // =====================================================
  // TOGGLE PARTICIPANT
  // =====================================================

  toggleParticipant(
    participantId: number
  ): void {

    const currentId =
      this.openParticipantId();


    // ===============================================
    // CLOSE CURRENT
    // ===============================================

    if (
      currentId === participantId
    ) {

      this.openParticipantId.set(
        null
      );

      return;

    }


    // ===============================================
    // OPEN NEW
    // ===============================================

    this.openParticipantId.set(
      participantId
    );

  }


  // =====================================================
  // SET CONTENT FILTER
  // =====================================================

  setFilter(
    type: TypeDailyContent
  ): void {

    this.activeFilter.set(
      type
    );

  }


  // =====================================================
  // VALIDATE CONTENT TYPE
  // =====================================================

  getContentType(
    content: DailyContent
  ): TypeDailyContent | null {

    const type =
      content.typeContenu
        ?.trim()
        .toUpperCase()
        .replace(/-/g, '_')
        .replace(/ /g, '_');


    switch (type) {

      case 'A_FAIRE':
      case 'TODO':
        return 'A_FAIRE';

      case 'EN_COURS':
      case 'IN_PROGRESS':
        return 'EN_COURS';

      case 'TERMINEE':
      case 'DONE':
        return 'TERMINEE';

      case 'BLOCKAGE':
      case 'BLOCKED':
        return 'BLOCKAGE';

      case 'A_TESTER':
      case 'TESTING':
        return 'A_TESTER';

      default:
        return null;

    }

  }


  // =====================================================
  // EXECUTION STATUS FROM USER STORY
  // =====================================================

  getExecutionState(
    content: DailyContent
  ): EtatExecution | null {

    const state =
      content.userStory?.etatExecution;


    if (
      state === 'A_FAIRE' ||
      state === 'EN_COURS' ||
      state === 'A_TESTER' ||
      state === 'TERMINEE' ||
      state === 'BLOCKAGE'
    ) {

      return state;

    }


    return null;

  }


  // =====================================================
  // GET EFFECTIVE EXECUTION STATUS
  // =====================================================

  getContentExecutionStatus(
    content: DailyContent
  ): EtatExecution | null {

    return (
      this.getExecutionState(content)
      ??
      this.getContentType(content)
    );

  }


  // =====================================================
  // COUNT CONTENTS BY STATUS
  // =====================================================

  getStatusCount(
    type: TypeDailyContent
  ): number {

    return this.contents()
      .filter(
        (content: DailyContent) =>
          this.getContentExecutionStatus(content) ===
          type
      )
      .length;

  }


  // =====================================================
  // GET PARTICIPANT CONTENTS
  // =====================================================

  getParticipantContents(
    participantId: number
  ): DailyContent[] {

    return this.contents()
      .filter(
        (content: DailyContent) =>
          content.participant?.participantId ===
          participantId
      );

  }


  // =====================================================
  // GET SELECTED CONTENT
  // =====================================================

  getSelectedContent(
    participant: ParticipantView
  ): DailyContent | null {

    if (
      !participant.contents.length
    ) {

      return null;

    }


    const selectedType =
      this.activeFilter();


    return (
      participant.contents.find(
        (content: DailyContent) =>
          this.getContentExecutionStatus(
            content
          ) === selectedType
      )
      ??
      null
    );

  }


  // =====================================================
  // CONTENT TYPE LABEL
  // =====================================================

  getContentTypeLabel(
    type: string | null | undefined
  ): string {

    switch (
      type
        ?.trim()
        .toUpperCase()
        .replace(/-/g, '_')
        .replace(/ /g, '_')
    ) {

      case 'A_FAIRE':
      case 'TODO':
        return 'À faire';

      case 'EN_COURS':
      case 'IN_PROGRESS':
        return 'En cours';

      case 'TERMINEE':
      case 'DONE':
        return 'Terminée';

      case 'BLOCKAGE':
      case 'BLOCKED':
        return 'Bloquée';

      case 'A_TESTER':
      case 'TESTING':
        return 'À tester';

      default:
        return type ?? 'Non défini';

    }

  }


  // =====================================================
  // CONTENT TYPE ICON
  // =====================================================

  getContentTypeIcon(
    type: string | null | undefined
  ): string {

    switch (
      type
        ?.trim()
        .toUpperCase()
        .replace(/-/g, '_')
        .replace(/ /g, '_')
    ) {

      case 'A_FAIRE':
      case 'TODO':
        return 'radio_button_unchecked';

      case 'EN_COURS':
      case 'IN_PROGRESS':
        return 'pending';

      case 'TERMINEE':
      case 'DONE':
        return 'check_circle';

      case 'BLOCKAGE':
      case 'BLOCKED':
        return 'block';

      case 'A_TESTER':
      case 'TESTING':
        return 'science';

      default:
        return 'chat';

    }

  }


  // =====================================================
  // EXECUTION STATUS LABEL
  // =====================================================

  getExecutionStatusLabel(
    status: EtatExecution | null | undefined
  ): string {

    switch (status) {

      case 'A_FAIRE':
        return 'À faire';

      case 'EN_COURS':
        return 'En cours';

      case 'A_TESTER':
        return 'À tester';

      case 'TERMINEE':
        return 'Terminée';

      case 'BLOCKAGE':
        return 'Bloquée';

      default:
        return 'Non défini';

    }

  }


  // =====================================================
  // STORY STATUS LABEL
  // =====================================================

  getStoryStatusLabel(
    status: string | undefined
  ): string {

    switch (status) {

      case 'ESTIMEE':
        return 'Estimée';

      case 'SELECTIONNEE':
        return 'Sélectionnée';

      case 'RETIREE':
        return 'Retirée';

      default:
        return status ?? '';

    }

  }


  // =====================================================
  // SESSION STATUS LABEL
  // =====================================================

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

      case 'PLANNED':
        return 'Planifiée';

      case 'CANCELLED':
        return 'Annulée';

      default:
        return status;

    }

  }

}