import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import {
  Workspace,
  CreateWorkspaceRequest,
  CreateWorkspaceResponse
} from './workspace.model';

import { WorkspaceDashboard } from '../../app/pages/workspace-components/models/workspace-dashboard.model';

const API_BASE_URL = 'http://localhost:8080/api';

@Injectable({
  providedIn: 'root'
})
export class WorkspaceService {

  private readonly http = inject(HttpClient);

  readonly workspace = signal<WorkspaceDashboard | null>(null);

  readonly workspaces = signal<Workspace[]>([]);

  readonly loading = signal(false);

  readonly error = signal<string | null>(null);

  getUserWorkspaces(): Observable<Workspace[]> {

    return this.http
      .get<Workspace[]>(`${API_BASE_URL}/espaces/me`)
      .pipe(
        tap(workspaces => {
          this.workspaces.set(workspaces);
        })
      );

  }

  createWorkspace(
    request: CreateWorkspaceRequest
  ): Observable<CreateWorkspaceResponse> {

    return this.http.post<CreateWorkspaceResponse>(
      `${API_BASE_URL}/espaces`,
      request
    );

  }

  getWorkspaceDashboard(
    espaceId: number
  ): Observable<WorkspaceDashboard> {

    return this.http.get<WorkspaceDashboard>(
      `${API_BASE_URL}/espaces/${espaceId}/dashboard`
    );

  }

  loadWorkspace(espaceId: number): void {

    this.loading.set(true);
    this.error.set(null);

    this.getWorkspaceDashboard(espaceId)
      .subscribe({

        next: workspace => {

          this.workspace.set(workspace);
          this.loading.set(false);

        },

        error: () => {

          this.error.set('Unable to load workspace.');
          this.loading.set(false);

        }

      });

  }

}