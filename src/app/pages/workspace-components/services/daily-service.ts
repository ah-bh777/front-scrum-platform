  import { Injectable, inject, signal } from '@angular/core';
  import { HttpClient } from '@angular/common/http';

  import {
    DailySession,
    DailyContent
  } from '../../workspace-components/models/sprint/daily.model';

  interface MeetingApiResponse {
    session: {
      sessionId: number;
      statut: string;
      commenceA: string;
      termineA: string | null;
    };

    sprint: {
      sprintId: number;
      titre?: string;
      nom?: string;
    } | null;

    participants: Array<{
      participantId: number;
      utilisateurId: number;
      pseudo: string;
      roleSession: string;
    }>;

    contents: Array<{
      dailyContentId: number;
      participantId: number;
      participantPseudo: string | null;
      typeContenu?: string;
      type?: string;
      description: string;
      creeA?: string;
      createdAt?: string;
      sprintUserStoryId: number | null;
      userStoryTitre: string | null;
    }>;
  }

  @Injectable({
    providedIn: 'root'
  })
  export class DailyService {

    private readonly http = inject(HttpClient);

    private readonly API =
      'http://localhost:8080/api/daily';

    readonly session = signal<DailySession | null>(null);

    readonly loading = signal(false);

    readonly error = signal<string | null>(null);

    loadSession(sessionId: number): void {

      if (!sessionId) {
        return;
      }

      this.session.set(null);
      this.loading.set(true);
      this.error.set(null);

      this.http
        .get<MeetingApiResponse>(`${this.API}/${sessionId}`)
        .subscribe({

          next: response => {

            const participants = new Map(
              (response.participants ?? []).map(
                participant => [
                  participant.participantId,
                  participant
                ]
              )
            );

            const dailyContents: DailyContent[] =
              (response.contents ?? []).map(content => {

                const participant =
                  participants.get(content.participantId);

                const pseudo =
                  content.participantPseudo?.trim()
                  || participant?.pseudo
                  || 'Participant inconnu';

                return {
                  dailyId: content.dailyContentId,

                  contenu: content.description,

                  typeContenu:
                    content.typeContenu
                    ?? content.type
                    ?? '',

                  creeA:
                    content.creeA
                    ?? content.createdAt
                    ?? '',

                  participant: {
                    participantId: content.participantId,
                    pseudo,
                    roleSession:
                      participant?.roleSession ?? 'PARTICIPANT'
                  },

                  utilisateur: {
                    utilisateurId:
                      participant?.utilisateurId ?? 0,

                    nom: '',
                    prenom: '',
                    email: ''
                  },

                  userStory: null,

                  // Preserve the story title even if the
                  // complete User Story object is unavailable.
                  userStoryTitre:
                    content.userStoryTitre ?? null
                };
              });

            const mappedSession: DailySession = {

              sessionId: response.session.sessionId,

              commenceA: response.session.commenceA,

              termineA: response.session.termineA,

              statut: response.session.statut,

              sprintId: response.sprint?.sprintId ?? 0,

              sprintTitre:
                response.sprint?.titre
                ?? response.sprint?.nom
                ?? 'Sprint',

              options: [],

              dailyContents
            };

            this.session.set(mappedSession);
            this.loading.set(false);
          },

          error: err => {

            console.error(
              'Unable to load Daily session',
              err
            );

            this.session.set(null);

            this.error.set(
              'Impossible de charger la session Daily.'
            );

            this.loading.set(false);
          }

        });
    }
  }