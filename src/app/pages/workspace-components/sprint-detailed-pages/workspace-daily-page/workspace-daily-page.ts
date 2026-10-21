import {

  ChangeDetectionStrategy,

  Component,

  computed,

  effect,

  inject,

  signal

} from '@angular/core';

import { Router } from '@angular/router';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs';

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

import { DailyMeetingService } from '../../services/daily-meeting-service';

import {

  DailyWebSocketEvent,

  DailyWebSocketService

} from '../../services/daily-websocket.service';

import { AuthService } from '../../../../auth/auth.service';

import { WorkspaceService } from '../../../../workspaces/workspace.service';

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

  readonly sprintService =

    inject(SprintService);

  readonly dailyService =

    inject(DailyService);

  readonly dailyMeetingService =

    inject(DailyMeetingService);

  readonly dailyWebSocketService =

    inject(DailyWebSocketService);

  readonly router =

    inject(Router);

  readonly authService =

    inject(AuthService);

  readonly workspaceService =

    inject(WorkspaceService);

  private readonly http = inject(HttpClient);

  readonly downloadingReport = signal(false);
  readonly reportError = signal<string | null>(null);

  downloadReport(): void {
    const sessionId = this.selectedDailyId();
    const utilisateurId = this.authService.userId();
    if (!sessionId || !utilisateurId || this.downloadingReport()) return;

    this.downloadingReport.set(true);
    this.reportError.set(null);
    const params = new HttpParams().set('utilisateurId', String(utilisateurId));
    // Change the host if your project uses a different API base URL or proxy.
    this.http.get(`http://localhost:8080/api/daily-content/sessions/${sessionId}/report`, {
      params, responseType: 'blob'
    }).pipe(finalize(() => this.downloadingReport.set(false))).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `daily-scrum-${sessionId}-rapport.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      error: () => this.reportError.set('Impossible de télécharger le rapport PDF. Vérifiez le service backend.')
    });
  }


  // =====================================================

  // CURRENT USER

  // =====================================================

  

  readonly utilisateurId = computed(

    () =>

      this.authService.userId() ?? 0

  );

  // =====================================================

  // SPRINT

  // =====================================================

  readonly sprint = computed(() =>

    this.sprintService.sprint()

  );

  // =====================================================

  // DAILY LIST

  // =====================================================

  

  readonly dailies =

    computed<Daily[]>(() => {

      return this.sprint()?.dailies ?? [];

    });

  // =====================================================

  // SELECTED DAILY ID

  // =====================================================

  readonly selectedDailyId =

    signal<number | null>(null);

  // =====================================================

  // ACTIVE DAILY

  // =====================================================

  

  readonly activeDaily = computed(

    () =>

      this.dailyMeetingService.activeDaily()

  );

  // =====================================================

  // SCRUM MASTER CHECK

  // =====================================================

  

  readonly isScrumMaster =

    computed<boolean>(() => {

      const currentSprint =

        this.sprint();

      if (!currentSprint) {

        return false;

      }

      const currentWorkspace =

        this.workspaceService

          .workspaces()

          .find(

            workspace =>

              workspace.espaceId ===

              currentSprint.espaceId

          );

      return (

        currentWorkspace?.role ===

        'SCRUM_MASTER'

      );

    });

  // =====================================================

  // SELECTED DAILY SESSION

  // =====================================================


  

  

  readonly daily =

    computed<DailySession | null>(() =>

      this.dailyService.session()

    );

  // =====================================================

  // DAILY CONTENTS

  // =====================================================

  readonly contents =

    computed<DailyContent[]>(() => {

      return this.daily()?.dailyContents ?? [];

    });

  // =====================================================

  // LOADING

  // =====================================================

  readonly loading =

    computed(() =>

      this.sprintService.loading() ||

      this.dailyService.loading()

    );

  // =====================================================

  // ERROR

  // =====================================================

  readonly error =

    computed<string | null>(() =>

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

    
/* =========================================
   DAILY SEARCH & PAGINATION
   ========================================= */

readonly dailySearchTerm = signal('');
readonly dailyPage = signal(1);
readonly dailyPageSize = 8;

// Filter and sort Dailies (newest first)
readonly filteredDailies = computed<Daily[]>(() => {
  const term = this.dailySearchTerm()
    .trim()
    .toLowerCase();

  const allDailies = [...this.dailies()].sort((a, b) => {
    return new Date(b.commenceA ?? 0).getTime()
      - new Date(a.commenceA ?? 0).getTime();
  });

  if (!term) {
    return allDailies;
  }

  return allDailies.filter(daily => {
    const id = String(daily.sessionId);
    const date = daily.commenceA
      ? new Date(daily.commenceA).toLocaleDateString('fr-FR')
      : '';

    return (
      id.includes(term) ||
      `daily #${id}`.includes(term) ||
      date.includes(term)
    );
  });
});

readonly totalDailyPages = computed(() =>
  Math.max(
    1,
    Math.ceil(
      this.filteredDailies().length / this.dailyPageSize
    )
  )
);

readonly currentDailyPage = computed(() =>
  Math.min(this.dailyPage(), this.totalDailyPages())
);

readonly paginatedDailies = computed<Daily[]>(() => {
  const start =
    (this.currentDailyPage() - 1) * this.dailyPageSize;

  return this.filteredDailies().slice(
    start,
    start + this.dailyPageSize
  );
});

readonly dailyPageNumbers = computed(() =>
  Array.from(
    { length: this.totalDailyPages() },
    (_, index) => index + 1
  )
);

setDailySearchTerm(event: Event): void {
  const input = event.target as HTMLInputElement;

  this.dailySearchTerm.set(input.value);
  this.dailyPage.set(1);
}

clearDailySearch(): void {
  this.dailySearchTerm.set('');
  this.dailyPage.set(1);
}

goToDailyPage(page: number): void {
  if (page < 1 || page > this.totalDailyPages()) {
    return;
  }

  this.dailyPage.set(page);
}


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

    

    effect(() => {

      const currentSprint =

        this.sprint();

      if (!currentSprint?.espaceId) {

        return;

      }

      const espaceId =

        currentSprint.espaceId;

      // =================================================

      // LOAD USER WORKSPACES

      // =================================================

      const userId =

        this.authService.userId();

      if (userId) {

        this.workspaceService

          .getUserWorkspaces(userId)

          .subscribe({

            error: err => {

              console.error(

                'Unable to load user workspaces:',

                err

              );

            }

          });

      }

      // =================================================

      // LOAD PERSISTENT ACTIVE DAILY

      // =================================================

      this.dailyMeetingService

        .loadActiveDaily(

          espaceId

        );

      // =================================================

      // SUBSCRIBE TO REAL-TIME EVENTS

      // =================================================

      this.subscribeToWorkspace(

        espaceId

      );

    });

  }

  // =====================================================

  // LOAD SPRINT

  // =====================================================

  loadSprint(

    sprintId: number

  ): void {

    if (

      !sprintId ||

      Number.isNaN(sprintId)

    ) {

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

  // WORKSPACE WEBSOCKET

  // =====================================================

  private subscribeToWorkspace(

    espaceId: number

  ): void {

    console.log(

      `Subscribing to workspace ${espaceId}`

    );

    this.dailyWebSocketService

      .subscribeToWorkspace(

        espaceId,

        event => {

          this.handleWorkspaceWebSocketEvent(

            event

          );

        }

      );

  }

  // =====================================================

  // HANDLE WORKSPACE WEBSOCKET EVENT

  // =====================================================

  private handleWorkspaceWebSocketEvent(

    event: DailyWebSocketEvent

  ): void {

    console.log(

      'Workspace WebSocket event:',

      event

    );

    // =====================================================

    // DAILY CREATED

    // =====================================================

    

    if (

      event.event === 'DAILY_CREATED'

    ) {

      console.log(

        'New Daily created:',

        event

      );

      const currentSprint =

        this.sprint();

      if (currentSprint?.espaceId) {

        this.dailyMeetingService

          .loadActiveDaily(

            currentSprint.espaceId

          );

      }

      return;

    }

    // =====================================================

    // SESSION STATUS CHANGED

    // =====================================================

    

    if (

      event.event === 'SESSION_STATUS_CHANGED'

    ) {

      const currentSprint =

        this.sprint();

      if (currentSprint?.espaceId) {

        this.dailyMeetingService

          .loadActiveDaily(

            currentSprint.espaceId

          );

      }

      return;

    }

  }

  // =====================================================

  // START NEW DAILY MEETING

  // =====================================================

  openDailyMeeting(): void {

    // ===================================================

    // SECURITY CHECK - SCRUM MASTER ONLY

    // ===================================================

    if (!this.isScrumMaster()) {

      console.warn(

        'Only the Scrum Master can start a Daily.'

      );

      return;

    }

    const currentSprint =

      this.sprint();

    // ===================================================

    // SPRINT MUST EXIST

    // ===================================================

    if (!currentSprint) {

      console.error(

        'Impossible de démarrer la réunion : Sprint introuvable.'

      );

      return;

    }

    const espaceId =

      currentSprint.espaceId;

    const sprintId =

      currentSprint.sprintId;

    // ===================================================

    // GENERATE DAILY TITLE

    // ===================================================

    const nextDailyNumber =

      this.dailies().length + 1;

    const titre =

      `Daily Scrum #${nextDailyNumber}`;

    console.log(

      'Creating new Daily:',

      {

        espaceId,

        sprintId,

        utilisateurId:

          this.utilisateurId(),

        titre

      }

    );

    // ===================================================

    // CREATE NEW DAILY

    // ===================================================

    this.dailyMeetingService

      .createDaily(

        espaceId,

        sprintId,

        this.utilisateurId(),

        titre

      )

      .subscribe({

        // ===============================================

        // SUCCESS

        // ===============================================

        next: meeting => {

          const sessionId =

            meeting.session.sessionId;

          console.log(

            'New Daily created:',

            meeting

          );

          console.log(

            'New Daily sessionId:',

            sessionId

          );

          // =============================================

          // UPDATE ACTIVE DAILY STATE

          // =============================================

          this.dailyMeetingService

            .activeDaily

            .set(meeting);

          // =============================================

          // NAVIGATE TO LIVE MEETING

          // =============================================

          this.router.navigate([

            '/workspace',

            espaceId,

            'sprints',

            sprintId,

            'daily',

            'meeting',

            sessionId

          ]);

        },

        // ===============================================

        // ERROR

        // ===============================================

        error: err => {

          console.error(

            'Impossible de créer la réunion Daily.',

            err

          );

        }

      });

  }

  // =====================================================

  // OPEN ACTIVE DAILY

  // =====================================================

  

openActiveDaily(): void {

  const active = this.activeDaily();

  if (!active?.session?.sessionId) {

    console.error('Aucune Daily active.');

    return;

  }

  const utilisateurId = this.authService.userId();

  if (!utilisateurId) {

    console.error('Utilisateur non connecté.');

    return;

  }

  const alreadyParticipant =

    active.participants?.some(

      participant =>

        participant.utilisateurId === utilisateurId

    ) ?? false;

  if (alreadyParticipant) {

    this.navigateToDailyMeeting(

      active.session.sessionId

    );

    return;

  }

  const currentUser =

    this.authService.currentUser();

  const pseudo = currentUser

    ? `${currentUser.prenom} ${currentUser.nom}`.trim()

    : `Utilisateur ${utilisateurId}`;

  // ---------------------------------------------------------

  // Determine the user's role in the workspace

  // ---------------------------------------------------------

  const currentWorkspace =

    this.workspaceService

      .workspaces()

      .find(

        workspace =>

          workspace.espaceId ===

          active.workspace.espaceId

      );

  const roleSession =

    currentWorkspace?.role === 'SCRUM_MASTER'

      ? 'ANIMATEUR'

      : 'PARTICIPANT';

  console.log(

    'Joining Daily with role:',

    roleSession

  );

  this.dailyMeetingService

    .joinDaily(

      active.session.sessionId,

      {

        utilisateurId,

        pseudo,

        roleSession

      }

    )

    .subscribe({

      next: () => {

        this.navigateToDailyMeeting(

          active.session.sessionId

        );

      },

      error: err => {

        console.error(

          'Impossible de rejoindre la Daily.',

          err

        );

      }

    });

}

  // =====================================================

  // NAVIGATE TO DAILY MEETING

  // =====================================================

  private navigateToDailyMeeting(

    sessionId: number

  ): void {

    const currentSprint =

      this.sprint();

    if (!currentSprint) {

      console.error(

        'Sprint introuvable.'

      );

      return;

    }

    this.router.navigate([

      '/workspace',

      currentSprint.espaceId,

      'sprints',

      currentSprint.sprintId,

      'daily',

      'meeting',

      sessionId

    ]);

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

    // ===================================================

    // REMEMBER SELECTED DAILY

    // ===================================================

    this.selectedDailyId.set(

      sessionId

    );

    // ===================================================

    // RESET DAILY UI

    // ===================================================

    this.searchTerm.set('');

    this.activeFilter.set(

      'A_FAIRE'

    );

    this.openParticipantId.set(

      null

    );

    // ===================================================

    // LOAD ACTUAL DAILY SESSION

    // ===================================================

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

    // ===================================================

    // CLOSE CURRENT

    // ===================================================

    if (

      currentId === participantId

    ) {

      this.openParticipantId.set(

        null

      );

      return;

    }

    // ===================================================

    // OPEN NEW

    // ===================================================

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

  
readonly selectedDailyInfo = computed(() => {
  const sessionId = this.selectedDailyId();

  if (sessionId === null) {
    return null;
  }

  return this.dailies().find(
    item => item.sessionId === sessionId
  ) ?? null;
});


  // =====================================================

  // DESTROY

  // =====================================================

  

  ngOnDestroy(): void {

    const espaceId =

      this.sprint()?.espaceId;

    if (espaceId) {

      this.dailyWebSocketService

        .disconnectWorkspace(

          espaceId

        );

    }

  }

}