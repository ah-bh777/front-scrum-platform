
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  effect,
  signal
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { firstValueFrom } from 'rxjs';


import {
  DailyContentType,
  DailyMeeting,
  DailyMeetingContent,
  DailyMeetingParticipant,
  DailyStoryOption,
  DailyStoryReservation,
  DailySubmissionRequest,
  DailyWebSocketEvent,
  UpdateDailyContentRequest
} from '../../models/sprint/daily-meeting.model';

import { DailyMeetingService } from '../../services/daily-meeting-service';
import { DailyWebSocketService } from '../../services/daily-websocket.service';
import { AuthService } from '../../../../auth/auth.service';

type DailySection = 'YESTERDAY' | 'TODAY' | 'BLOCKERS';

interface ContributionDraft {
  localId: number;
  section: DailySection;
  type: DailyContentType;
  sprintUserStoryId: number | null;
  description: string;
}

interface ParticipantFeed {
  participant: DailyMeetingParticipant;
  contents: DailyMeetingContent[];
  latestAt: string | null;
}

interface EditContributionDraft {
  dailyContentId: number;
  type: DailyContentType;
  description: string;
  sprintUserStoryId: number | null;
}

@Component({
  selector: 'app-daily-meeting-page',
  standalone: true,
  imports: [
    MatIconModule,
    MatButtonModule,
    DatePipe,
    FormsModule
  ],
  templateUrl: './daily-meeting-page.html',
  styleUrl: './daily-meeting-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DailyMeetingPage implements OnDestroy {
  readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  readonly http = inject(HttpClient);
  readonly dailyMeetingService = inject(DailyMeetingService);
  readonly dailyWebSocketService = inject(DailyWebSocketService);
  readonly authService = inject(AuthService);

  readonly espaceId = Number(
    this.route.snapshot.paramMap.get('espaceId')
  );

  readonly sprintId = Number(
    this.route.snapshot.paramMap.get('sprintId')
  );

  readonly sessionId = Number(
    this.route.snapshot.paramMap.get('sessionId')
  );

  private readonly api = 'http://localhost:8080/api/daily';
  private destroyed = false;
  private navigatingAway = false;
  readonly meetingEnded = signal(false);
  private nextDraftId = 1;

  

  readonly meeting = computed<DailyMeeting | null>(
    () => {
      const meeting = this.dailyMeetingService.meeting();
      return meeting?.session.sessionId === this.sessionId ? meeting : null;
    }
  );

  readonly contents = computed<DailyMeetingContent[]>(
    () => this.meeting()?.contents ?? []
  );

  readonly stories = computed<DailyStoryOption[]>(
    () => this.dailyMeetingService.stories()
  );

  readonly loading = computed(
    () => this.dailyMeetingService.loading()
  );

  readonly storiesLoading = computed(
    () => this.dailyMeetingService.storiesLoading()
  );

  readonly error = computed(
    () => this.dailyMeetingService.error()
  );

  readonly websocketConnected = computed(
    () => this.dailyWebSocketService.connected()
  );

  readonly utilisateurId = computed<number | null>(
    () => this.authService.userId()
  );

  readonly currentParticipant =
    computed<DailyMeetingParticipant | null>(() => {
      const userId = this.utilisateurId();

      if (userId == null) {
        return null;
      }

      return this.meeting()?.participants.find(
        participant => participant.utilisateurId === userId
      ) ?? null;
    });

  readonly participantById = computed(() => {
    return new Map(
      (this.meeting()?.participants ?? []).map(
        participant => [
          participant.participantId,
          participant
        ] as const
      )
    );
  });

  readonly isScrumMaster = computed(
    () => this.currentParticipant()?.roleSession === 'ANIMATEUR'
  );

  readonly hasSubmitted = computed(
    () => this.currentParticipant()?.submitted === true
  );

  readonly canSubmitContent = computed(() => {
    const participant = this.currentParticipant();

    return !!participant &&
      participant.roleSession !== 'OBSERVATEUR' &&
      this.meeting()?.session.statut === 'ACTIVE' &&
      !participant.submitted;
  });

  readonly canManagePersistedContent = computed(() => {
    const participant = this.currentParticipant();

    return !!participant &&
      participant.roleSession !== 'OBSERVATEUR' &&
      this.meeting()?.session.statut === 'ACTIVE';
  });

  canEditContribution(content: DailyMeetingContent): boolean {
    const participant = this.currentParticipant();

    return this.canManagePersistedContent() &&
      participant !== null &&
      content.participantId === participant.participantId;
  }

  canDeleteContribution(content: DailyMeetingContent): boolean {
    return this.canEditContribution(content);
  }

  readonly submittedParticipants = computed(
    () => (this.meeting()?.participants ?? []).filter(
      participant => participant.submitted
    )
  );

  readonly pendingParticipants = computed(
    () => (this.meeting()?.participants ?? []).filter(
      participant => !participant.submitted
    )
  );

  readonly submittedCount = computed(
    () => this.submittedParticipants().length
  );

  readonly notSubmittedCount = computed(
    () => this.pendingParticipants().length
  );

  readonly myContributions = computed(() => {
    const participantId = this.currentParticipant()?.participantId;

    return this.contents().filter(
      content => content.participantId === participantId
    );
  });

  readonly contentTypes: {
    value: DailyContentType;
    label: string;
  }[] = [
    { value: 'A_FAIRE', label: 'À faire' },
    { value: 'EN_COURS', label: 'En cours' },
    { value: 'TERMINEE', label: 'Terminée' },
    { value: 'BLOCKAGE', label: 'Blocage' },
    { value: 'A_TESTER', label: 'À tester' }
  ];

  readonly todayTypes = this.contentTypes.filter(
    item =>
      item.value === 'A_FAIRE' ||
      item.value === 'EN_COURS' ||
      item.value === 'A_TESTER'
  );

  readonly sections: {
    key: DailySection;
    title: string;
    button: string;
  }[] = [
    {
      key: 'YESTERDAY',
      title: "Ce que j'ai fait hier",
      button: 'Ajouter une contribution'
    },
    {
      key: 'TODAY',
      title: "Ce que je vais faire aujourd'hui",
      button: 'Ajouter une contribution'
    },
    {
      key: 'BLOCKERS',
      title: 'Mes blocages',
      button: 'Ajouter un blocage'
    }
  ];

  getSection(type: DailyContentType): DailySection {
    if (type === 'TERMINEE') {
      return 'YESTERDAY';
    }

    if (type === 'BLOCKAGE') {
      return 'BLOCKERS';
    }

    return 'TODAY';
  }

  getTypeLabel(type: DailyContentType): string {
    return this.contentTypes.find(
      item => item.value === type
    )?.label ?? type;
  }

  sectionContents(
    contents: DailyMeetingContent[],
    section: DailySection
  ): DailyMeetingContent[] {
    return contents.filter(
      content => this.getSection(content.type) === section
    );
  }

  sectionDrafts(section: DailySection): ContributionDraft[] {
    return this.draftsBySection()[section];
  }

  readonly searchQuery = signal('');
  readonly selectedFilter = signal('TOUS');
  readonly sortNewestFirst = signal(true);

  readonly filteredContents = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const filter = this.selectedFilter();

    return this.contents()
      .filter(content => {
        const author =
          content.participantPseudo ||
          this.participantById().get(content.participantId)?.pseudo ||
          'Participant inconnu';

        const matchesFilter =
          filter === 'TOUS' ||
          content.type === filter;

        const matchesSearch =
          !query ||
          [
            author,
            content.description,
            content.userStoryTitre ?? '',
            this.getTypeLabel(content.type)
          ].some(value =>
            value.toLowerCase().includes(query)
          );

        return matchesFilter && matchesSearch;
      })
      .sort((a, b) => {
        const difference =
          new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime();

        return difference * (
          this.sortNewestFirst() ? 1 : -1
        );
      });
  });

  readonly participantFeed = computed<ParticipantFeed[]>(() => {
    const groups = new Map<number, ParticipantFeed>();

    for (const content of this.filteredContents()) {
      const activeParticipant =
        this.participantById().get(content.participantId);

      let group = groups.get(content.participantId);

      if (!group) {
        group = {
          participant: {
            participantId: content.participantId,
            utilisateurId:
              activeParticipant?.utilisateurId ?? null,
            pseudo:
              content.participantPseudo?.trim() ||
              activeParticipant?.pseudo ||
              'Participant inconnu',
            roleSession:
              activeParticipant?.roleSession ?? 'PARTICIPANT',
            submitted:
              activeParticipant?.submitted ?? true,
            submittedAt:
              activeParticipant?.submittedAt ?? null
          },
          contents: [],
          latestAt: null
        };

        groups.set(content.participantId, group);
      }

      group.contents.push(content);

      if (
        content.createdAt &&
        (!group.latestAt || content.createdAt > group.latestAt)
      ) {
        group.latestAt = content.createdAt;
      }
    }

    return [...groups.values()].sort((a, b) => {
      const difference =
        new Date(b.latestAt ?? 0).getTime() -
        new Date(a.latestAt ?? 0).getTime();

      return difference * (
        this.sortNewestFirst() ? 1 : -1
      );
    });
  });

  toggleSort(): void {
    this.sortNewestFirst.update(value => !value);
  }

  readonly reservations = signal<DailyStoryReservation[]>([]);
  readonly reservationsLoading = signal(false);
  readonly reservationsError = signal<string | null>(null);
  readonly reservationSaving = signal(false);
  readonly reservationError = signal<string | null>(null);
  readonly reservingDraftId = signal<number | null>(null);

  readonly myReservations = computed(() => {
    const participantId = this.currentParticipant()?.participantId;

    return this.reservations().filter(
      reservation =>
        reservation.participantSessionId === participantId
    );
  });

  readonly availableStories = computed(() => {
    return this.stories().filter(
      story => !this.isStoryReservedByOther(
        story.sprintUserStoryId
      )
    );
  });

  readonly unavailableStories = computed(() => {
    return this.stories().filter(
      story => this.isStoryReservedByOther(
        story.sprintUserStoryId
      )
    );
  });

  isStoryReservedByMe(storyId: number): boolean {
    const participant = this.currentParticipant();

    return !!participant &&
      this.reservations().some(
        reservation =>
          reservation.sprintUserStoryId === storyId &&
          reservation.participantSessionId ===
            participant.participantId
      );
  }

  isStoryReservedByOther(storyId: number): boolean {
    const participant = this.currentParticipant();

    return this.reservations().some(
      reservation =>
        reservation.sprintUserStoryId === storyId &&
        reservation.participantSessionId !==
          participant?.participantId
    );
  }

  private async refreshReservations(): Promise<void> {
    if (this.destroyed) {
      return;
    }

    this.reservationsLoading.set(true);
    this.reservationsError.set(null);

    try {
      const result = await firstValueFrom(
        this.http.get<DailyStoryReservation[]>(
          `${this.api}/${this.sessionId}/reservations`
        )
      );

      if (!this.destroyed) {
        this.reservations.set(result);
      }
    } catch {
      if (!this.destroyed) {
        this.reservationsError.set(
          'Impossible de charger les réservations.'
        );
      }
    } finally {
      if (!this.destroyed) {
        this.reservationsLoading.set(false);
      }
    }
  }

  private reservationRequest(storyId: number) {
    const participant = this.currentParticipant();
    const utilisateurId = this.utilisateurId();

    if (!participant || utilisateurId == null) {
      throw new Error('Participant introuvable.');
    }

    return {
      participantSessionId: participant.participantId,
      sprintUserStoryId: storyId
    };
  }

  private async reserveStory(storyId: number): Promise<void> {
    if (this.isStoryReservedByMe(storyId)) {
      return;
    }

    if (this.isStoryReservedByOther(storyId)) {
      throw new Error(
        'Cette User Story est déjà réservée.'
      );
    }

    const reservation = await firstValueFrom(
      this.http.post<DailyStoryReservation>(
        `${this.api}/${this.sessionId}/reservations`,
        this.reservationRequest(storyId)
      )
    );

    if (!this.destroyed) {
      this.reservations.update(items => [
        ...items.filter(
          item => item.sprintUserStoryId !== storyId
        ),
        reservation
      ]);
    }
  }

  private async releaseStory(storyId: number): Promise<void> {
    if (!this.isStoryReservedByMe(storyId)) {
      return;
    }

    await firstValueFrom(
      this.http.request<void>(
        'DELETE',
        `${this.api}/${this.sessionId}/reservations`,
        {
          body: this.reservationRequest(storyId)
        }
      )
    );

    if (!this.destroyed) {
      this.reservations.update(items =>
        items.filter(
          item => item.sprintUserStoryId !== storyId
        )
      );
    }
  }

  readonly submissionModalOpen = signal(false);
  readonly submissionSaving = signal(false);
  readonly submissionError = signal<string | null>(null);
  readonly submissionStarted = signal(false);
  readonly contributionDrafts = signal<ContributionDraft[]>([]);

  readonly draftsBySection = computed(() => {
    const drafts = this.contributionDrafts();

    return {
      YESTERDAY: drafts.filter(draft => draft.section === 'YESTERDAY'),
      TODAY: drafts.filter(draft => draft.section === 'TODAY'),
      BLOCKERS: drafts.filter(draft => draft.section === 'BLOCKERS')
    };
  });

  readonly validDrafts = computed(() => {
    return this.contributionDrafts().filter(
      draft => draft.description.trim().length > 0
    );
  });

  readonly canSaveContributions = computed(() => {
    const drafts = this.contributionDrafts();

    const allDraftsValid = drafts.every(draft => {
      const hasDescription =
        draft.description.trim().length > 0;

      const hasStory =
        draft.sprintUserStoryId !== null;

      if (!hasDescription && !hasStory) {
        return true;
      }

      if (!hasDescription) {
        return false;
      }

      if (!hasStory) {
        return true;
      }

      return this.isStoryReservedByMe(
        draft.sprintUserStoryId!
      );
    });

    const needsReservations = drafts.some(
      draft => draft.sprintUserStoryId !== null
    );

    return (
      this.canSubmitContent() &&
      allDraftsValid &&
      this.validDrafts().length > 0 &&
      !this.submissionSaving() &&
      !this.submissionStarted() &&
      !this.reservationSaving() &&
      (
        !needsReservations ||
        (
          !this.reservationsLoading() &&
          !this.reservationsError()
        )
      )
    );
  });

  private newDraft(
    section: DailySection
  ): ContributionDraft {
    const type: DailyContentType =
      section === 'YESTERDAY'
        ? 'TERMINEE'
        : section === 'BLOCKERS'
          ? 'BLOCKAGE'
          : 'EN_COURS';

    return {
      localId: this.nextDraftId++,
      section,
      type,
      sprintUserStoryId: null,
      description: ''
    };
  }

  addContributionDraft(section: DailySection): void {
    if (
      !this.canSubmitContent() ||
      this.submissionSaving() ||
      this.submissionStarted()
    ) {
      return;
    }

    this.contributionDrafts.update(drafts => [
      ...drafts,
      this.newDraft(section)
    ]);
  }

  async removeContributionDraft(
    localId: number
  ): Promise<void> {
    if (
      this.submissionSaving() ||
      this.submissionStarted() ||
      this.reservationSaving()
    ) {
      return;
    }

    const oldStoryId =
      this.contributionDrafts().find(
        draft => draft.localId === localId
      )?.sprintUserStoryId;

    this.contributionDrafts.update(drafts =>
      drafts.filter(
        draft => draft.localId !== localId
      )
    );

    if (
      oldStoryId != null &&
      !this.contributionDrafts().some(
        draft => draft.sprintUserStoryId === oldStoryId
      )
    ) {
      try {
        await this.releaseStory(oldStoryId);
      } catch {
        this.reservationError.set(
          'Impossible de libérer la réservation.'
        );
      }
    }
  }

  updateContributionDraft(
    localId: number,
    changes: Partial<ContributionDraft>
  ): void {
    if (
      this.submissionSaving() ||
      this.submissionStarted()
    ) {
      return;
    }

    if (changes.sprintUserStoryId !== undefined) {
      void this.changeDraftStory(
        localId,
        changes.sprintUserStoryId
      );
      return;
    }

    this.contributionDrafts.update(drafts =>
      drafts.map(draft => {
        if (draft.localId !== localId) {
          return draft;
        }

        const allowedTypes: DailyContentType[] =
          draft.section === 'YESTERDAY'
            ? ['TERMINEE']
            : draft.section === 'BLOCKERS'
              ? ['BLOCKAGE']
              : ['A_FAIRE', 'EN_COURS', 'A_TESTER'];

        return {
          ...draft,
          description:
            changes.description ?? draft.description,
          type:
            changes.type &&
            allowedTypes.includes(changes.type)
              ? changes.type
              : draft.type
        };
      })
    );
  }

  async changeDraftStory(
    localId: number,
    newStoryId: number | null
  ): Promise<void> {
    if (
      this.submissionSaving() ||
      this.submissionStarted() ||
      this.reservationSaving() ||
      !this.canSubmitContent()
    ) {
      return;
    }

    const draft = this.contributionDrafts().find(
      item => item.localId === localId
    );

    if (!draft || draft.sprintUserStoryId === newStoryId) {
      return;
    }

    const oldStoryId = draft.sprintUserStoryId;

    this.reservationSaving.set(true);
    this.reservingDraftId.set(localId);
    this.reservationError.set(null);

    try {
      if (newStoryId !== null) {
        await this.reserveStory(newStoryId);
      }

      if (this.destroyed) {
        return;
      }

      this.contributionDrafts.update(drafts =>
        drafts.map(item =>
          item.localId === localId
            ? {
                ...item,
                sprintUserStoryId: newStoryId
              }
            : item
        )
      );

      if (
        oldStoryId !== null &&
        !this.contributionDrafts().some(
          item => item.sprintUserStoryId === oldStoryId
        )
      ) {
        try {
          await this.releaseStory(oldStoryId);
        } catch {
          this.reservationError.set(
            'Impossible de libérer l’ancienne réservation.'
          );
        }
      }
    } catch (error) {
      this.reservationError.set(
        error instanceof HttpErrorResponse &&
        error.status === 409
          ? 'Cette User Story vient d’être réservée par un autre participant.'
          : error instanceof Error
            ? error.message
            : 'Impossible de réserver la User Story.'
      );

      await this.refreshReservations();
    } finally {
      if (!this.destroyed) {
        this.reservationSaving.set(false);
        this.reservingDraftId.set(null);
      }
    }
  }

  openSubmissionModal(): void {
    if (
      !this.canSubmitContent() ||
      this.submissionStarted()
    ) {
      return;
    }

    this.submissionError.set(null);

    if (this.contributionDrafts().length === 0) {
      this.contributionDrafts.set([
        this.newDraft('YESTERDAY'),
        this.newDraft('TODAY'),
        this.newDraft('BLOCKERS')
      ]);
    }

    this.submissionModalOpen.set(true);
  }

  closeSubmissionModal(): void {
    if (
      this.submissionSaving() ||
      this.reservationSaving()
    ) {
      return;
    }

    this.submissionModalOpen.set(false);
    this.submissionError.set(null);
  }

  async submitContent(): Promise<void> {
    if (!this.canSaveContributions()) {
      this.submissionError.set(
        'Saisissez une description. Une User Story est facultative, ' +
        'mais une Story sélectionnée doit être réservée.'
      );
      return;
    }

    const participant = this.currentParticipant();
    const utilisateurId = this.utilisateurId();

    if (!participant || utilisateurId == null) {
      return;
    }

    const request: DailySubmissionRequest = {
      participantSessionId: participant.participantId,
      contents: this.validDrafts().map(draft => ({
        sprintUserStoryId: draft.sprintUserStoryId,
        type: draft.type,
        description: draft.description.trim()
      }))
    };

    this.submissionStarted.set(true);
    this.submissionSaving.set(true);
    this.submissionError.set(null);

    try {
      await firstValueFrom(
        this.http.post<unknown>(
          `${this.api}/${this.sessionId}/submissions`,
          request
        )
      );

      if (this.destroyed) {
        return;
      }

      this.contributionDrafts.set([]);
      this.submissionModalOpen.set(false);

      this.dailyMeetingService.loadMeeting(
        this.sessionId
      );

      void this.refreshReservations();
    } catch (error) {
      console.error('Daily submission failed:', error);

      if (error instanceof HttpErrorResponse) {
        console.error('HTTP status:', error.status);
        console.error('Backend response:', error.error);
        console.error('Request URL:', error.url);
      }

      if (!this.destroyed) {
        this.submissionError.set(
          'Soumission non confirmée. Vos brouillons sont conservés. ' +
          'Actualisez la réunion avant de réessayer.'
        );

        this.dailyMeetingService.loadMeeting(this.sessionId);
      }
    } finally {
      if (!this.destroyed) {
        this.submissionSaving.set(false);
      }
    }
  }

  readonly editModalOpen = signal(false);
  readonly editingContentId = signal<number | null>(null);
  readonly editDraft = signal<EditContributionDraft | null>(null);
  readonly editSaving = signal(false);
  readonly editError = signal<string | null>(null);
  readonly editReservationSaving = signal(false);

  readonly canSaveEdit = computed(() => {
    const draft = this.editDraft();

    return !!draft &&
      draft.description.trim().length > 0 &&
      this.canManagePersistedContent() &&
      !this.editSaving() &&
      !this.editReservationSaving() &&
      !this.reservationSaving() &&
      !this.submissionSaving() &&
      !this.deletingContentId();
  });

  openEditContribution(content: DailyMeetingContent): void {
    if (
      !this.canEditContribution(content) ||
      this.editSaving() ||
      this.deletingContentId() !== null
    ) {
      return;
    }

    this.editError.set(null);
    this.editingContentId.set(content.dailyContentId);

    this.editDraft.set({
      dailyContentId: content.dailyContentId,
      description: content.description,
      type: content.type,
      sprintUserStoryId: content.sprintUserStoryId
    });

    this.editModalOpen.set(true);
    void this.refreshReservations();
  }

  updateEditDraft(
    changes: Partial<EditContributionDraft>
  ): void {
    if (
      this.editSaving() ||
      this.editReservationSaving()
    ) {
      return;
    }

    this.editDraft.update(draft =>
      draft
        ? {
            ...draft,
            ...changes
          }
        : null
    );

    this.editError.set(null);
  }

  closeEditContribution(): void {
    if (
      this.editSaving() ||
      this.editReservationSaving()
    ) {
      return;
    }

    this.editModalOpen.set(false);
    this.editingContentId.set(null);
    this.editDraft.set(null);
    this.editError.set(null);
  }

  async saveEditedContribution(): Promise<void> {
    const draft = this.editDraft();
    const utilisateurId = this.utilisateurId();

    if (
      !draft ||
      utilisateurId == null ||
      !this.canSaveEdit()
    ) {
      return;
    }

    const original = this.contents().find(
      content =>
        content.dailyContentId === draft.dailyContentId
    );

    if (!original || !this.canEditContribution(original)) {
      this.editError.set(
        'Cette contribution ne peut plus être modifiée.'
      );
      return;
    }

    const storyChanged =
      original.sprintUserStoryId !== draft.sprintUserStoryId;

    const targetStoryId = draft.sprintUserStoryId;

    this.editSaving.set(true);
    this.editError.set(null);

    try {
      if (
        storyChanged &&
        targetStoryId !== null &&
        !this.isStoryReservedByMe(targetStoryId)
      ) {
        this.editReservationSaving.set(true);

        try {
          await this.reserveStory(targetStoryId);
        } finally {
          this.editReservationSaving.set(false);
        }
      }

      if (this.destroyed) {
        return;
      }

      const request: UpdateDailyContentRequest = {
        type: draft.type,
        description: draft.description.trim(),
        updateStory: storyChanged
      };

      if (storyChanged) {
        request.sprintUserStoryId = targetStoryId;
      }

      await firstValueFrom(
        this.dailyMeetingService.updateContent(
          this.sessionId,
          draft.dailyContentId,
          request
        )
      );

      if (this.destroyed) {
        return;
      }

      this.editModalOpen.set(false);
      this.editingContentId.set(null);
      this.editDraft.set(null);
      this.editError.set(null);

      this.dailyMeetingService.loadMeeting(this.sessionId);
      void this.refreshReservations();
    } catch (error) {
      console.error('Contribution update failed:', error);

      if (!this.destroyed) {
        this.editError.set(
          this.contentOperationError(
            error,
            'Impossible de modifier la contribution.'
          )
        );

        void this.refreshReservations();
      }
    } finally {
      if (!this.destroyed) {
        this.editSaving.set(false);
        this.editReservationSaving.set(false);
      }
    }
  }

  readonly resetConfirmationOpen = signal(false);
  readonly resettingSubmission = signal(false);
  readonly resetSubmissionError = signal<string | null>(null);

  readonly canResetSubmission = computed(() =>
    this.canManagePersistedContent() &&
    this.hasSubmitted() &&
    !this.resettingSubmission() &&
    !this.submissionSaving() &&
    !this.editSaving() &&
    this.deletingContentId() === null
  );

  requestSubmissionReset(): void {
    if (!this.canResetSubmission()) {
      return;
    }

    this.resetSubmissionError.set(null);
    this.resetConfirmationOpen.set(true);
  }

  cancelSubmissionReset(): void {
    if (this.resettingSubmission()) {
      return;
    }

    this.resetConfirmationOpen.set(false);
    this.resetSubmissionError.set(null);
  }

  async confirmSubmissionReset(): Promise<void> {
    const utilisateurId = this.utilisateurId();

    if (!this.canResetSubmission() || utilisateurId == null) {
      return;
    }

    this.resettingSubmission.set(true);
    this.resetSubmissionError.set(null);

    try {
      const daily = await firstValueFrom(
        this.http.delete<DailyMeeting>(
          `${this.api}/${this.sessionId}/submissions/me`
        )
      );

      if (this.destroyed) {
        return;
      }

      this.dailyMeetingService.meeting.set(daily);

      this.editModalOpen.set(false);
      this.editingContentId.set(null);
      this.editDraft.set(null);
      this.editError.set(null);
      this.contributionDrafts.set([]);
      this.submissionStarted.set(false);
      this.submissionSaving.set(false);
      this.submissionError.set(null);
      this.resetConfirmationOpen.set(false);

      await this.refreshReservations();

      if (!this.destroyed && this.canSubmitContent()) {
        this.openSubmissionModal();
      }
    } catch (error) {
      if (!this.destroyed) {
        this.resetSubmissionError.set(
          this.contentOperationError(
            error,
            'Impossible de réinitialiser votre soumission.'
          )
        );
      }
    } finally {
      if (!this.destroyed) {
        this.resettingSubmission.set(false);
      }
    }
  }

  readonly deletingContentId = signal<number | null>(null);
  readonly deleteError = signal<string | null>(null);

  async deleteContribution(
    content: DailyMeetingContent
  ): Promise<void> {
    const utilisateurId = this.utilisateurId();

    if (
      !this.canDeleteContribution(content) ||
      utilisateurId == null ||
      this.deletingContentId() !== null ||
      this.editSaving() ||
      this.submissionSaving()
    ) {
      return;
    }

    const confirmed = window.confirm(
      'Voulez-vous vraiment supprimer cette contribution ? ' +
      'Cette action est irréversible.'
    );

    if (!confirmed) {
      return;
    }

    this.deletingContentId.set(content.dailyContentId);
    this.deleteError.set(null);

    try {
      await firstValueFrom(
        this.dailyMeetingService.deleteContent(
          this.sessionId,
          content.dailyContentId
        )
      );

      if (this.destroyed) {
        return;
      }

      const meeting = this.meeting();

      if (meeting) {
        this.dailyMeetingService.meeting.set({
          ...meeting,
          contents: meeting.contents.filter(
            item =>
              item.dailyContentId !== content.dailyContentId
          )
        });
      }

      this.dailyMeetingService.loadMeeting(this.sessionId);
      void this.refreshReservations();
    } catch (error) {
      console.error('Contribution deletion failed:', error);

      if (!this.destroyed) {
        this.deleteError.set(
          this.contentOperationError(
            error,
            'Impossible de supprimer la contribution.'
          )
        );
      }
    } finally {
      if (!this.destroyed) {
        this.deletingContentId.set(null);
      }
    }
  }

  private contentOperationError(
    error: unknown,
    fallback: string
  ): string {
    if (!(error instanceof HttpErrorResponse)) {
      return fallback;
    }

    const backendMessage =
      typeof error.error?.message === 'string'
        ? error.error.message.trim()
        : null;

    if (error.status === 403) {
      return backendMessage ||
        'Vous n’êtes pas autorisé à modifier ou supprimer cette contribution.';
    }

    if (error.status === 404) {
      return backendMessage ||
        'Cette contribution est introuvable.';
    }

    if (error.status === 409) {
      return backendMessage ||
        'Un conflit est survenu pendant cette opération.';
    }

    if (error.status === 400) {
      return backendMessage ||
        'Opération refusée. Vérifiez les informations de la contribution.';
    }

    if (error.status >= 500) {
      return 'Une erreur est survenue sur le serveur. Veuillez réessayer.';
    }

    if (error.status === 0) {
      return 'Impossible de contacter le serveur. Vérifiez votre connexion.';
    }

    return backendMessage || fallback;
  }

  readonly leaving = signal(false);
  readonly ending = signal(false);

  async leaveMeeting(): Promise<void> {
    const participant = this.currentParticipant();

    if (
      !participant ||
      this.leaving() ||
      this.submissionSaving() ||
      this.editSaving() ||
      this.deletingContentId() !== null
    ) {
      return;
    }

    this.leaving.set(true);

    try {
      await firstValueFrom(
        this.http.post<unknown>(
          `${this.api}/${this.sessionId}/participants/${participant.participantId}/leave`,
          {}
        )
      );

      if (!this.destroyed) {
        this.backToDailySelection();
      }
    } catch {
      if (!this.destroyed) {
        this.leaving.set(false);
      }
    }
  }

  async endMeeting(): Promise<void> {
    if (
      this.utilisateurId() == null ||
      !this.isScrumMaster() ||
      this.meeting()?.session.statut !== 'ACTIVE' ||
      this.ending() ||
      this.editSaving() ||
      this.deletingContentId() !== null
    ) {
      return;
    }

    this.ending.set(true);

    try {
      await firstValueFrom(
        this.dailyMeetingService.changeStatus(this.sessionId, {
          statut: 'TERMINEE'
        })
      );

      if (!this.destroyed) {
        this.handleMeetingEnded();
      }
    } catch (error) {
      console.error('Impossible de terminer la réunion Daily.', error);
    } finally {
      if (!this.destroyed) {
        this.ending.set(false);
      }
    }
  }

  private handleMeetingEnded(): void {
    if (this.destroyed || this.meetingEnded()) {
      return;
    }

    this.meetingEnded.set(true);
    this.dailyMeetingService.clearActiveDaily(this.sessionId);
    this.backToDailySelection();
  }

  backToDailySelection(): void {
    if (this.destroyed || this.navigatingAway) {
      return;
    }

    this.navigatingAway = true;

    void this.router.navigate([
      '/workspace',
      this.espaceId,
      'sprints',
      this.sprintId,
      'daily'
    ], { replaceUrl: true }).then(navigated => {
      if (!navigated) {
        this.navigatingAway = false;
      }
    }).catch(() => {
      this.navigatingAway = false;
    });
  }

  constructor() {
    effect(() => {
      const meeting = this.meeting();
      if (!this.loading() && meeting?.session.statut === 'TERMINEE') {
        this.handleMeetingEnded();
      }
    });

    effect(() => {
      const userId = this.authService.userId();

      if (userId !== null) {
        return;
      }

      if (this.authService.isAuthenticated()) {
        this.authService.loadCurrentUser().subscribe({
          error: error => {
            console.error('Failed to load current user:', error);
          }
        });
      }
});

    if (!this.sessionId || !this.sprintId) {
      console.error(
        'Daily Meeting : sessionId ou sprintId manquant.'
      );
      return;
    }

    this.dailyMeetingService.loadMeeting(
      this.sessionId
    );

    this.dailyMeetingService.loadStories(
      this.sprintId
    );

    void this.refreshReservations();

    this.dailyWebSocketService.connect(
      this.sessionId,
      event => this.handleWebSocketEvent(event),
      () => {
        if (!this.destroyed && !this.meetingEnded()) {
          this.dailyMeetingService.loadMeeting(this.sessionId);
        }
      }
    );
  }

  private handleWebSocketEvent(
    event: DailyWebSocketEvent
  ): void {
    if (
      this.destroyed ||
      event.sessionId !== this.sessionId
    ) {
      return;
    }

    const meeting = this.meeting();

    switch (event.event as string) {
      case 'PARTICIPANT_JOINED': {
        if (!meeting || !event.participant) {
          return;
        }

        const participant = event.participant;

        const participants = meeting.participants.some(
          item => item.participantId === participant.participantId
        )
          ? meeting.participants.map(item =>
              item.participantId === participant.participantId
                ? {
                    ...participant,
                    submitted:
                      participant.submitted || item.submitted,
                    submittedAt:
                      participant.submittedAt ?? item.submittedAt
                  }
                : item
            )
          : [
              ...meeting.participants,
              participant
            ];

        this.dailyMeetingService.meeting.set({
          ...meeting,
          participants
        });

        break;
      }

      case 'PARTICIPANT_LEFT': {
        if (!meeting || !event.participant) {
          return;
        }

        this.dailyMeetingService.meeting.set({
          ...meeting,
          participants: meeting.participants.filter(
            participant =>
              participant.participantId !==
              event.participant!.participantId
          )
        });

        break;
      }

      case 'CONTENT_ADDED':
      case 'CONTENT_UPDATED': {
        if (!meeting || !event.content) {
          return;
        }

        const content = event.content;

        const exists = meeting.contents.some(
          item =>
            item.dailyContentId === content.dailyContentId
        );

        this.dailyMeetingService.meeting.set({
          ...meeting,
          contents: exists
            ? meeting.contents.map(item =>
                item.dailyContentId === content.dailyContentId
                  ? content
                  : item
              )
            : [
                ...meeting.contents,
                content
              ]
        });

        break;
      }

      case 'CONTENT_DELETED': {
        if (!meeting || !event.content) {
          return;
        }

        const deletedId = event.content.dailyContentId;

        this.dailyMeetingService.meeting.set({
          ...meeting,
          contents: meeting.contents.filter(
            item => item.dailyContentId !== deletedId
          )
        });

        break;
      }

      case 'SUBMISSION_RESET': {
        if (meeting && event.participant) {
          const participant = event.participant;

          this.dailyMeetingService.meeting.set({
            ...meeting,
            participants: meeting.participants.map(item =>
              item.participantId === participant.participantId
                ? {
                    ...item,
                    ...participant,
                    submitted: false,
                    submittedAt: null
                  }
                : item
            ),
            contents: meeting.contents.filter(item =>
              item.participantId !== participant.participantId
            )
          });
        }

        this.dailyMeetingService.loadMeeting(this.sessionId);
        void this.refreshReservations();
        break;
      }

      case 'SUBMISSION_COMPLETED': {
        if (!meeting || !event.participant) {
          return;
        }

        const participant = event.participant;

        this.dailyMeetingService.meeting.set({
          ...meeting,
          participants: meeting.participants.map(item =>
            item.participantId === participant.participantId
              ? {
                  ...item,
                  submitted: true,
                  submittedAt:
                    participant.submittedAt ?? item.submittedAt
                }
              : item
          )
        });

        break;
      }

      case 'STORY_RESERVED': {
        if (!event.reservation) {
          return;
        }

        const reservation = event.reservation;

        this.reservations.update(items => [
          ...items.filter(
            item =>
              item.sprintUserStoryId !==
              reservation.sprintUserStoryId
          ),
          reservation
        ]);

        break;
      }

      case 'STORY_RELEASED':
      case 'STORY_RESERVATION_EXPIRED': {
        if (!event.reservation) {
          void this.refreshReservations();
          return;
        }

        const storyId =
          event.reservation.sprintUserStoryId;

        this.reservations.update(items =>
          items.filter(
            reservation =>
              reservation.sprintUserStoryId !== storyId
          )
        );

        break;
      }

      case 'SESSION_STATUS_CHANGED': {
        if (meeting && event.session) {
          this.dailyMeetingService.meeting.set({
            ...meeting,
            session: event.session
          });
        }

        if (event.session?.statut === 'TERMINEE') {
          this.handleMeetingEnded();
        } else if (!event.session) {
          this.dailyMeetingService.loadMeeting(this.sessionId);
        }

        break;
      }

      default:
        break;
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.dailyWebSocketService.disconnectDaily();
  }
}
