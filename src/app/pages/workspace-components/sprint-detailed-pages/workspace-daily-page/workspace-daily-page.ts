import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  DestroyRef,
  untracked
} from '@angular/core';

import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, Subscription } from 'rxjs';
import { DatePipe } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

import {
  DailyMeeting
} from '../../models/sprint/daily-meeting.model';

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

interface ParticipantView extends DailyParticipant {
  nom: string;
  prenom: string;
  email: string;
  dernierUpdate: string | null;
  contents: DailyContent[];
}

type TypeDailyContent =
  | 'A_FAIRE'
  | 'EN_COURS'
  | 'TERMINEE'
  | 'BLOCKAGE'
  | 'A_TESTER';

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

  readonly sprintService = inject(SprintService);
  readonly dailyService = inject(DailyService);
  readonly dailyMeetingService = inject(DailyMeetingService);
  readonly dailyWebSocketService = inject(DailyWebSocketService);
  readonly router = inject(Router);
  readonly authService = inject(AuthService);
  readonly workspaceService = inject(WorkspaceService);

  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  private dailyHistoryRequest?: Subscription;

  private subscribedWorkspaceId: number | null = null;

  private readonly terminatedSessionIds = signal<Set<number>>(
    new Set<number>()
  );

  readonly downloadingReport = signal(false);
  readonly reportError = signal<string | null>(null);

  readonly utilisateurId = computed(
    () => this.authService.userId() ?? 0
  );

  readonly sprint = computed(
    () => this.sprintService.sprint()
  );

  readonly espaceId = computed(
    () => this.sprint()?.espaceId ?? null
  );

  readonly sprintId = computed(
    () => this.sprint()?.sprintId ?? null
  );

  readonly dailies = computed<Daily[]>(
    () => this.sprint()?.dailies ?? []
  );

  readonly selectedDailyId = signal<number | null>(null);

  readonly activeDaily = computed<DailyMeeting | null>(() => {
    const currentSprint = this.sprint();
    const daily = this.dailyMeetingService.activeDaily();

    if (!currentSprint || !daily) {
      return null;
    }

    if (
      daily.session.statut !== 'ACTIVE' ||
      daily.session.dateFin != null
    ) {
      return null;
    }

    if (
      daily.workspace.espaceId !== currentSprint.espaceId ||
      daily.sprint.sprintId !== currentSprint.sprintId
    ) {
      return null;
    }

    if (
      this.terminatedSessionIds().has(
        daily.session.sessionId
      )
    ) {
      return null;
    }

    const session = this.dailies().find(
      item => item.sessionId === daily.session.sessionId
    );

    if (
      session &&
      (
        this.isTerminalStatus(session.statut) ||
        session.termineA != null
      )
    ) {
      return null;
    }

    return daily;
  });

  readonly isScrumMaster = computed<boolean>(() => {
    const currentSprint = this.sprint();

    if (!currentSprint) {
      return false;
    }

    const currentWorkspace = this.workspaceService
      .workspaces()
      .find(
        workspace =>
          workspace.espaceId === currentSprint.espaceId
      );

    return currentWorkspace?.role === 'SCRUM_MASTER';
  });

  readonly daily = computed<DailySession | null>(
    () => this.dailyService.session()
  );

  readonly contents = computed<DailyContent[]>(
    () => this.daily()?.dailyContents ?? []
  );

  readonly loading = computed(
    () =>
      this.sprintService.loading() ||
      this.dailyService.loading()
  );

  readonly error = computed<string | null>(
    () =>
      this.sprintService.error() ??
      this.dailyService.error()
  );

  readonly searchTerm = signal('');

  readonly activeFilter = signal<TypeDailyContent>(
    'A_FAIRE'
  );

  readonly openParticipantId = signal<number | null>(
    null
  );

  readonly participants = computed<ParticipantView[]>(() => {
    const contents = this.contents();
    const map = new Map<number, ParticipantView>();

    for (const content of contents) {
      const participant = content.participant;

      if (!participant) {
        continue;
      }

      const participantId = participant.participantId;

      if (!map.has(participantId)) {
        map.set(participantId, {
          participantId,
          pseudo: participant.pseudo ?? '',
          roleSession: participant.roleSession ?? '',
          nom: content.utilisateur?.nom ?? '',
          prenom: content.utilisateur?.prenom ?? '',
          email: content.utilisateur?.email ?? '',
          dernierUpdate: content.creeA ?? null,
          contents: []
        });
      }

      const current = map.get(participantId);

      if (!current) {
        continue;
      }

      current.contents.push(content);

      if (
        content.creeA &&
        (
          !current.dernierUpdate ||
          new Date(content.creeA) >
          new Date(current.dernierUpdate)
        )
      ) {
        current.dernierUpdate = content.creeA;
      }
    }

    return Array.from(map.values());
  });

  readonly dailySearchTerm = signal('');
  readonly dailyPage = signal(1);
  readonly dailyPageSize = 8;

  readonly filteredDailies = computed<Daily[]>(() => {
    const term = this.dailySearchTerm()
      .trim()
      .toLowerCase();

    const allDailies = [...this.dailies()].sort(
      (a, b) =>
        new Date(b.commenceA ?? 0).getTime() -
        new Date(a.commenceA ?? 0).getTime()
    );

    if (!term) {
      return allDailies;
    }

    return allDailies.filter(daily => {
      const id = String(daily.sessionId);

      const date = daily.commenceA
        ? new Date(daily.commenceA)
            .toLocaleDateString('fr-FR')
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
        this.filteredDailies().length /
        this.dailyPageSize
      )
    )
  );

  readonly currentDailyPage = computed(() =>
    Math.min(
      this.dailyPage(),
      this.totalDailyPages()
    )
  );

  readonly paginatedDailies = computed<Daily[]>(() => {
    const start =
      (this.currentDailyPage() - 1) *
      this.dailyPageSize;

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

  readonly filteredParticipants = computed<ParticipantView[]>(() => {
    const term = this.searchTerm()
      .trim()
      .toLowerCase();

    const participants = this.participants();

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

  readonly selectedDailyInfo = computed(() => {
    const sessionId = this.selectedDailyId();

    if (sessionId === null) {
      return null;
    }

    return this.dailies().find(
      item => item.sessionId === sessionId
    ) ?? null;
  });

  constructor() {
    effect(() => {
      const espaceId = this.espaceId();
      const userId = this.authService.userId();

      untracked(() => {
        if (!espaceId || !userId) {
          if (this.subscribedWorkspaceId !== null) {
            this.dailyWebSocketService.disconnectWorkspace(
              this.subscribedWorkspaceId
            );

            this.subscribedWorkspaceId = null;
          }

          return;
        }

        if (this.subscribedWorkspaceId === espaceId) {
          return;
        }

        if (this.subscribedWorkspaceId !== null) {
          this.dailyWebSocketService.disconnectWorkspace(
            this.subscribedWorkspaceId
          );
        }

        this.subscribedWorkspaceId = espaceId;

        this.terminatedSessionIds.set(
          new Set<number>()
        );

        this.workspaceService
          .getUserWorkspaces()
          .pipe(
            takeUntilDestroyed(this.destroyRef)
          )
          .subscribe({
            error: err => {
              console.error(
                'Unable to load user workspaces:',
                err
              );
            }
          });

        this.subscribeToWorkspace(espaceId);

        this.dailyMeetingService.loadActiveDaily(
          espaceId
        );
      });
    });

    effect(() => {
      const connected =
        this.dailyWebSocketService.connected();

      const version =
        this.dailyWebSocketService.connectionVersion();

      const espaceId = this.espaceId();
      const sprintId = this.sprintId();
      const userId = this.authService.userId();

      if (!espaceId || !sprintId || !userId) {
        return;
      }

      untracked(() => {
        this.dailyMeetingService.loadActiveDaily(
          espaceId
        );

        this.refreshDailyHistory(sprintId);

        if (connected && version) {
          console.log(
            'Daily state synchronized with WebSocket connection:',
            version
          );
        }
      });
    });
  }

  private isTerminalStatus(status: string): boolean {
    return (
      status === 'TERMINEE' ||
      status === 'CLOSED' ||
      status === 'CANCELLED'
    );
  }

  private markSessionTerminated(
    sessionId: number
  ): void {
    this.terminatedSessionIds.update(ids => {
      if (ids.has(sessionId)) {
        return ids;
      }

      const updated = new Set(ids);

      updated.add(sessionId);

      return updated;
    });

    this.dailyMeetingService.clearActiveDaily(
      sessionId
    );
  }

  private subscribeToWorkspace(
    espaceId: number
  ): void {
    this.dailyWebSocketService.subscribeToWorkspace(
      espaceId,
      event => {
        if (this.espaceId() !== espaceId) {
          return;
        }

        this.handleWorkspaceWebSocketEvent(event);
      }
    );
  }

  private handleWorkspaceWebSocketEvent(
    event: DailyWebSocketEvent
  ): void {
    const currentSprint = this.sprint();

    if (!currentSprint) {
      return;
    }

    const espaceId = currentSprint.espaceId;
    const sprintId = currentSprint.sprintId;

    if (event.event === 'DAILY_CREATED') {
      this.dailyMeetingService.loadActiveDaily(
        espaceId
      );

      this.refreshDailyHistory(sprintId);

      return;
    }

    if (event.event === 'SESSION_STATUS_CHANGED') {
      const session = event.session;

      if (session) {
        const terminated =
          this.isTerminalStatus(session.statut) ||
          session.dateFin != null;

        if (terminated) {
          this.markSessionTerminated(
            event.sessionId
          );
        } else if (session.statut !== 'ACTIVE') {
          this.dailyMeetingService.clearActiveDaily(
            event.sessionId
          );
        }

        this.sprintService.sprint.update(current => {
          if (
            !current ||
            current.sprintId !== sprintId ||
            current.espaceId !== espaceId
          ) {
            return current;
          }

          return {
            ...current,
            dailies: current.dailies.map(daily =>
              daily.sessionId === event.sessionId
                ? {
                    ...daily,
                    statut: session.statut,
                    termineA: session.dateFin
                  }
                : daily
            )
          };
        });
      }

      this.dailyMeetingService.loadActiveDaily(
        espaceId
      );

      this.refreshDailyHistory(sprintId);
    }
  }

  private refreshDailyHistory(
    sprintId: number
  ): void {
    this.dailyHistoryRequest?.unsubscribe();

    this.dailyHistoryRequest = this.sprintService
      .getSprintDetails(sprintId)
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          const current = this.sprint();

          if (
            !current ||
            current.sprintId !== sprintId ||
            current.espaceId !== response.espaceId
          ) {
            return;
          }

          const updatedIds = new Set(
            this.terminatedSessionIds()
          );

          for (const daily of response.dailies ?? []) {
            if (
              this.isTerminalStatus(daily.statut) ||
              daily.termineA != null
            ) {
              updatedIds.add(daily.sessionId);
            }
          }

          this.terminatedSessionIds.set(updatedIds);

          const active =
            this.dailyMeetingService.activeDaily();

          if (
            active &&
            updatedIds.has(active.session.sessionId)
          ) {
            this.dailyMeetingService.clearActiveDaily(
              active.session.sessionId
            );
          }

          this.sprintService.sprint.update(sprint => {
            if (
              !sprint ||
              sprint.sprintId !== sprintId ||
              sprint.espaceId !== response.espaceId
            ) {
              return sprint;
            }

            const previousDailies = new Map(
              sprint.dailies.map(
                daily => [daily.sessionId, daily]
              )
            );

            const dailies = (
              response.dailies ?? []
            ).map(daily => {
              const previous = previousDailies.get(
                daily.sessionId
              );

              if (
                previous &&
                this.isTerminalStatus(previous.statut) &&
                !this.isTerminalStatus(daily.statut)
              ) {
                return previous;
              }

              return daily;
            });

            return {
              ...sprint,
              dailies
            };
          });
        },

        error: err => {
          console.error(
            'Impossible de synchroniser les Dailies.',
            err
          );
        }
      });
  }

  downloadReport(): void {
    const sessionId = this.selectedDailyId();
    const utilisateurId = this.authService.userId();

    if (
      !sessionId ||
      !utilisateurId ||
      this.downloadingReport()
    ) {
      return;
    }

    this.downloadingReport.set(true);
    this.reportError.set(null);

    this.http
      .get(
        `http://localhost:8080/api/daily-content/sessions/${sessionId}/report`,
        {
          responseType: 'blob'
        }
      )
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() =>
          this.downloadingReport.set(false)
        )
      )
      .subscribe({
        next: blob => {
          const url = URL.createObjectURL(blob);

          const link = document.createElement('a');

          link.href = url;

          link.download =
            `daily-scrum-${sessionId}-rapport.pdf`;

          document.body.appendChild(link);

          link.click();
          link.remove();

          setTimeout(
            () => URL.revokeObjectURL(url),
            1000
          );
        },

        error: () => {
          this.reportError.set(
            'Impossible de télécharger le rapport PDF. Vérifiez le service backend.'
          );
        }
      });
  }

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
    if (
      page < 1 ||
      page > this.totalDailyPages()
    ) {
      return;
    }

    this.dailyPage.set(page);
  }

  loadSprint(sprintId: number): void {
    if (!sprintId || Number.isNaN(sprintId)) {
      console.error(
        'Invalid sprint ID:',
        sprintId
      );

      return;
    }

    this.sprintService.loadSprint(sprintId);
  }

  openDailyMeeting(): void {
    if (!this.isScrumMaster()) {
      console.warn(
        'Only the Scrum Master can start a Daily.'
      );

      return;
    }

    const currentSprint = this.sprint();

    if (!currentSprint) {
      console.error(
        'Impossible de démarrer la réunion : Sprint introuvable.'
      );

      return;
    }

    if (this.activeDaily()) {
      return;
    }

    const espaceId = currentSprint.espaceId;
    const sprintId = currentSprint.sprintId;

    const nextDailyNumber =
      this.dailies().length + 1;

    const titre =
      `Daily Scrum #${nextDailyNumber}`;

    this.dailyMeetingService
      .createDaily(
        espaceId,
        sprintId,
        titre
      )
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: meeting => {
          if (
            this.espaceId() !== espaceId ||
            this.sprintId() !== sprintId
          ) {
            return;
          }

          const sessionId =
            meeting.session.sessionId;

          if (
            meeting.session.statut !== 'ACTIVE' ||
            meeting.session.dateFin != null
          ) {
            this.dailyMeetingService.loadActiveDaily(
              espaceId
            );

            this.refreshDailyHistory(sprintId);

            return;
          }

          this.dailyMeetingService.activeDaily.set(
            meeting
          );

          this.navigateToDailyMeeting(sessionId);
        },

        error: err => {
          console.error(
            'Impossible de créer la réunion Daily.',
            err
          );

          this.dailyMeetingService.loadActiveDaily(
            espaceId
          );

          this.refreshDailyHistory(sprintId);
        }
      });
  }

  openActiveDaily(): void {
    const active = this.activeDaily();

    if (!active?.session?.sessionId) {
      return;
    }

    const utilisateurId = this.authService.userId();

    if (!utilisateurId) {
      return;
    }

    const sessionId = active.session.sessionId;

    const alreadyParticipant =
      active.participants?.some(
        participant =>
          participant.utilisateurId === utilisateurId
      ) ?? false;

    if (alreadyParticipant) {
      this.navigateToDailyMeeting(sessionId);
      return;
    }

    const currentUser =
      this.authService.currentUser();

    const pseudo = currentUser
      ? `${currentUser.prenom} ${currentUser.nom}`.trim()
      : `Utilisateur ${utilisateurId}`;

    const currentWorkspace = this.workspaceService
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

    this.dailyMeetingService
      .joinDaily(sessionId, {
        pseudo,
        roleSession
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          if (
            this.activeDaily()?.session.sessionId !==
            sessionId
          ) {
            return;
          }

          this.navigateToDailyMeeting(sessionId);
        },

        error: err => {
          console.error(
            'Impossible de rejoindre la Daily.',
            err
          );

          const espaceId = this.espaceId();
          const sprintId = this.sprintId();

          if (espaceId) {
            this.dailyMeetingService.loadActiveDaily(
              espaceId
            );
          }

          if (sprintId) {
            this.refreshDailyHistory(sprintId);
          }
        }
      });
  }

  private navigateToDailyMeeting(
    sessionId: number
  ): void {
    const currentSprint = this.sprint();

    if (!currentSprint) {
      return;
    }

    if (
      this.terminatedSessionIds().has(sessionId)
    ) {
      return;
    }

    if (
      this.activeDaily()?.session.sessionId !==
      sessionId
    ) {
      return;
    }

    void this.router.navigate([
      '/workspace',
      currentSprint.espaceId,
      'sprints',
      currentSprint.sprintId,
      'daily',
      'meeting',
      sessionId
    ]);
  }

  selectDaily(sessionId: number): void {
    if (!sessionId) {
      return;
    }

    this.selectedDailyId.set(sessionId);

    this.searchTerm.set('');
    this.activeFilter.set('A_FAIRE');
    this.openParticipantId.set(null);

    this.dailyService.loadSession(sessionId);
  }

  backToDailySelection(): void {
    this.selectedDailyId.set(null);

    this.dailyService.session.set(null);

    this.searchTerm.set('');
    this.activeFilter.set('A_FAIRE');
    this.openParticipantId.set(null);

    const espaceId = this.espaceId();
    const sprintId = this.sprintId();

    if (espaceId) {
      this.dailyMeetingService.loadActiveDaily(
        espaceId
      );
    }

    if (sprintId) {
      this.refreshDailyHistory(sprintId);
    }
  }

  isDailySelected(
    sessionId: number
  ): boolean {
    return this.selectedDailyId() === sessionId;
  }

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

  setSearchTerm(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.searchTerm.set(input.value);
  }

  resetFilters(): void {
    this.searchTerm.set('');
  }

  isParticipantOpen(
    participantId: number
  ): boolean {
    return (
      this.openParticipantId() === participantId
    );
  }

  toggleParticipant(
    participantId: number
  ): void {
    const currentId =
      this.openParticipantId();

    if (currentId === participantId) {
      this.openParticipantId.set(null);
      return;
    }

    this.openParticipantId.set(participantId);
  }

  setFilter(type: TypeDailyContent): void {
    this.activeFilter.set(type);
  }

  getContentType(
    content: DailyContent
  ): TypeDailyContent | null {
    const type = content.typeContenu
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

  getContentExecutionStatus(
    content: DailyContent
  ): EtatExecution | null {
    return (
      this.getExecutionState(content) ??
      this.getContentType(content)
    );
  }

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

  getSelectedContent(
    participant: ParticipantView
  ): DailyContent | null {
    if (!participant.contents.length) {
      return null;
    }

    const selectedType =
      this.activeFilter();

    return (
      participant.contents.find(
        (content: DailyContent) =>
          this.getContentExecutionStatus(content) ===
          selectedType
      ) ?? null
    );
  }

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

  getStatusLabel(
    status: string
  ): string {
    return this.getDailyStatusLabel(status);
  }

  ngOnDestroy(): void {
    this.dailyHistoryRequest?.unsubscribe();

    if (this.subscribedWorkspaceId !== null) {
      this.dailyWebSocketService.disconnectWorkspace(
        this.subscribedWorkspaceId
      );

      this.subscribedWorkspaceId = null;
    }
  }
}