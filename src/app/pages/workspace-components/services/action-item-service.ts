  import {
    Injectable,
    inject,
    signal
  } from '@angular/core';

  import { HttpClient } from '@angular/common/http';

  import {
    SprintActionItemsResponse
  } from '../../workspace-components/models/sprint/action-item';


  @Injectable({
    providedIn: 'root'
  })
  export class ActionItemService {

    private readonly http = inject(HttpClient);

    private readonly API =
      'http://localhost:8080/api/sprints';


    readonly data =
      signal<SprintActionItemsResponse | null>(null);


    readonly loading =
      signal(false);


    readonly error =
      signal<string | null>(null);


    loadActionItems(
      sprintId: number
    ): void {

      if (!sprintId) {
        return;
      }


      this.loading.set(true);

      this.error.set(null);


      this.http
        .get<SprintActionItemsResponse>(
          `${this.API}/${sprintId}/action-items`
        )
        .subscribe({

          next: response => {

            this.data.set(response);

            this.loading.set(false);

          },


          error: err => {

            console.error(
              'Unable to load sprint action items',
              err
            );

            this.error.set(
              'Impossible de charger les éléments d’action.'
            );

            this.loading.set(false);

          }

        });

    }

  }