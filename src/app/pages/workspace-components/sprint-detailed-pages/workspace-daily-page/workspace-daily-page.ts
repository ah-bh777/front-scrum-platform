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
import { DailyService } from '../../../workspace-components/services/daily-service';


// =====================================================
// DAILY CONTENT TYPE
// =====================================================

export type TypeDailyContent =
  | 'A_FAIRE'
  | 'EN_COURS'
  | 'TERMINEE'
  | 'BLOCKAGE'
  | 'A_TESTER';


// =====================================================
// USER STORY EXECUTION STATUS
// =====================================================

export type EtatExecution =
  | 'A_FAIRE'
  | 'EN_COURS'
  | 'A_TESTER'
  | 'TERMINEE'
  | 'BLOCKAGE';


// =====================================================
// FRONTEND USER STORY
// =====================================================

type DailyUserStoryView = {

  sprintUserStoryId?: number;

  titre?: string;

  description?: string | null;

  priorite?: string;

  storyPoints?: number;

  statut?: string;

  etatExecution?: EtatExecution | null;

  retenue?: boolean | null;

  estimationFinale?: number | null;

};


// =====================================================
// FRONTEND DAILY CONTENT
// =====================================================

type DailyContentView = {

  dailyId?: number;

  contenu?: string;

  typeContenu?: TypeDailyContent | string | null;

  creeA?: string | null;

  participant?: {

    participantId: number;

    pseudo?: string | null;

    roleSession?: string | null;

  } | null;

  utilisateur?: {

    utilisateurId?: number;

    nom?: string | null;

    prenom?: string | null;

    email?: string | null;

  } | null;

  userStory?: DailyUserStoryView | null;

};


// =====================================================
// PARTICIPANT VIEW
// =====================================================

type ParticipantView = {

  participantId: number;

  pseudo: string;

  prenom: string;

  nom: string;

  roleSession: string;

  dernierUpdate: string | null;

  contents: DailyContentView[];

};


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

  readonly sprintService =
    inject(SprintService);

  readonly dailyService =
    inject(DailyService);


  // =====================================================
  // DAILY SESSION
  // =====================================================

  readonly sprint = computed(() =>
    this.sprintService.sprint()
  );


  readonly daily = computed(() =>
    this.dailyService.session()
  );


  readonly contents =
    computed<DailyContentView[]>(() => {

      return (
        this.daily()?.dailyContents ?? []
      ) as DailyContentView[];

    });


  readonly loading = computed(() =>
    this.dailyService.loading()
  );


  readonly error = computed(() =>
    this.dailyService.error()
  );


  // =====================================================
  // SEARCH
  // =====================================================

  readonly searchTerm =
    signal('');


  // =====================================================
  // ACTIVE DAILY CONTENT FILTER
  // =====================================================

  readonly activeFilter =
    signal<TypeDailyContent>('A_FAIRE');


  // =====================================================
  // OPEN PARTICIPANT
  // =====================================================
  //
  // null = no participant is open
  //
  // This guarantees that only ONE participant
  // can be open at a time.
  //
  // Default value is null, therefore all cards
  // are CLOSED when the page loads.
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

              prenom:
                content.utilisateur?.prenom ?? '',

              nom:
                content.utilisateur?.nom ?? '',

              roleSession:
                participant.roleSession ?? '',

              dernierUpdate:
                content.creeA ?? null,

              contents: []

            }
          );

        }


        const current =
          map.get(participantId)!;


        // ===============================================
        // ADD CONTENT
        // ===============================================

        current.contents.push(
          content
        );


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
    computed(() => {

      const term =
        this.searchTerm()
          .trim()
          .toLowerCase();


      if (!term) {
        return this.participants();
      }


      return this.participants()
        .filter(participant => {

          const fullName = `
            ${participant.pseudo}
            ${participant.prenom}
            ${participant.nom}
            ${participant.roleSession}
          `
            .trim()
            .toLowerCase();


          return fullName.includes(term);

        });

    });


  // =====================================================
  // CONSTRUCTOR
  // =====================================================

  constructor() {

    effect(() => {

      const sprint =
        this.sprint();


      const sessionId =
        sprint?.dailies?.[0]?.sessionId;


      if (!sessionId) {
        return;
      }


      if (
        this.daily()?.sessionId ===
        sessionId
      ) {

        return;

      }


      this.dailyService
        .loadSession(sessionId);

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

    return (
      this.openParticipantId() ===
      participantId
    );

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
    // CLICKING THE CURRENTLY OPEN CARD
    // → CLOSE IT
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
    // CLICKING ANOTHER CARD
    // → CLOSE OLD ONE
    // → OPEN NEW ONE
    // ===============================================

    this.openParticipantId.set(
      participantId
    );

  }


  // =====================================================
  // DAILY CONTENT FILTER
  // =====================================================

  setFilter(
    type: TypeDailyContent
  ): void {

    this.activeFilter.set(
      type
    );

  }


  // =====================================================
  // VALIDATE DAILY CONTENT TYPE
  // =====================================================

  getContentType(
    content: DailyContentView
  ): TypeDailyContent | null {

    const type =
      content.typeContenu;


    if (
      type === 'A_FAIRE' ||
      type === 'EN_COURS' ||
      type === 'TERMINEE' ||
      type === 'BLOCKAGE' ||
      type === 'A_TESTER'
    ) {

      return type;

    }


    return null;

  }


  // =====================================================
  // COUNT CONTENTS BY DAILY TYPE
  // =====================================================

  getStatusCount(
    type: TypeDailyContent
  ): number {

    return this.contents()
      .filter(content =>
        this.getContentType(content) ===
        type
      )
      .length;

  }


  // =====================================================
  // GET SELECTED CONTENT
  // =====================================================

  getSelectedContent(
    participant: ParticipantView
  ): DailyContentView | null {

    if (
      !participant?.contents?.length
    ) {

      return null;

    }


    const selectedType =
      this.activeFilter();


    return (
      participant.contents.find(
        content =>
          this.getContentType(content) ===
          selectedType
      )
      ?? null
    );

  }


  // =====================================================
  // DAILY CONTENT TYPE LABEL
  // =====================================================

  getContentTypeLabel(
    type: string | null | undefined
  ): string {

    switch (type) {

      case 'A_FAIRE':
        return 'À faire';

      case 'EN_COURS':
        return 'En cours';

      case 'TERMINEE':
        return 'Terminée';

      case 'BLOCKAGE':
        return 'Bloquée';

      case 'A_TESTER':
        return 'À tester';

      default:
        return type ?? 'Non défini';

    }

  }


  // =====================================================
  // DAILY CONTENT TYPE ICON
  // =====================================================

  getContentTypeIcon(
    type: string | null | undefined
  ): string {

    switch (type) {

      case 'A_FAIRE':
        return 'radio_button_unchecked';

      case 'EN_COURS':
        return 'pending';

      case 'TERMINEE':
        return 'check_circle';

      case 'BLOCKAGE':
        return 'block';

      case 'A_TESTER':
        return 'science';

      default:
        return 'chat';

    }

  }


  // =====================================================
  // EXECUTION STATUS
  // =====================================================

  getExecutionState(
    content: DailyContentView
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
  // EXECUTION STATUS LABEL
  // =====================================================

  getExecutionStatusLabel(
    status:
      EtatExecution |
      null |
      undefined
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
  // SESSION STATUS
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

      default:
        return status;

    }

  }


  // =====================================================
  // PLANNING STATUS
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

}