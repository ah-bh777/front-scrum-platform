import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Observable } from 'rxjs';

import { Workspace } from './workspace.model';
import { WorkspaceDashboard } from '../../app/pages/workspace-components/models/workspace-dashboard.model';

const API_BASE_URL = 'http://localhost:8080/api';

@Injectable({
  providedIn: 'root'
})
export class WorkspaceService {

  private readonly http = inject(HttpClient);

  // ==========================
  // Current Workspace Signals
  // ==========================

  readonly workspace =
    signal<WorkspaceDashboard | null>(null);

  readonly loading =
    signal(false);

  readonly error =
    signal<string | null>(null);


  getUserWorkspaces(
    userId: number
  ): Observable<Workspace[]> {

    return this.http.get<Workspace[]>(
      `${API_BASE_URL}/utilisateurs/${userId}/Espaces`
    );

  }


  loadWorkspace(
    espaceId: number
  ): void {

    this.loading.set(true);

    this.error.set(null);

    this.http
      .get<WorkspaceDashboard>(
        `${API_BASE_URL}/espaces/${espaceId}/dashboard`
      )
      .subscribe({

        next: workspace => {

          this.workspace.set(workspace);

          this.loading.set(false);

        },

        error: () => {

          this.error.set(
            'Unable to load workspace.'
          );

          this.loading.set(false);

        }

      });

  }

}