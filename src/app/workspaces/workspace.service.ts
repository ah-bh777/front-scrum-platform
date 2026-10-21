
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

  // =====================================================
  // DEPENDENCIES
  // =====================================================

  private readonly http = inject(HttpClient);

  // =====================================================
  // CURRENT WORKSPACE SIGNALS
  // =====================================================

  readonly workspace = signal<WorkspaceDashboard | null>(null);

  readonly workspaces = signal<Workspace[]>([]);

  readonly loading = signal(false);

  readonly error = signal<string | null>(null);

  // =====================================================
  // GET USER WORKSPACES
  // =====================================================

  /**
   * Returns all workspaces accessible to the user.
   *
   * GET /api/espaces/users/{utilisateurId}
   */
  getUserWorkspaces(
    userId: number
  ): Observable<Workspace[]> {

    return this.http
      .get<Workspace[]>(
        `${API_BASE_URL}/espaces/users/${userId}`
      )
      .pipe(
        tap(workspaces => {
          this.workspaces.set(workspaces);
        })
      );
  }

  // =====================================================
  // CREATE WORKSPACE
  // =====================================================

  /**
   * Creates a workspace.
   *
   * POST /api/espaces
   *
   * The backend automatically:
   * - Creates the workspace
   * - Adds the creator as a member
   * - Assigns SCRUM_MASTER to the creator
   */
  createWorkspace(
    request: CreateWorkspaceRequest
  ): Observable<CreateWorkspaceResponse> {

    return this.http.post<CreateWorkspaceResponse>(
      `${API_BASE_URL}/espaces`,
      request
    );
  }

  // =====================================================
  // LOAD WORKSPACE DASHBOARD
  // =====================================================

  /**
   * Loads the dashboard for a selected workspace.
   *
   * GET /api/espaces/{espaceId}/dashboard
   */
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
