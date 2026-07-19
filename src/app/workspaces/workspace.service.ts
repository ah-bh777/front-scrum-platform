import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Workspace } from './workspace.model';

const API_BASE_URL = 'http://localhost:8080/api';

@Injectable({
  providedIn: 'root'
})
export class WorkspaceService {
  private readonly http = inject(HttpClient);

  getUserWorkspaces(userId: number): Observable<Workspace[]> {

    console.log('WorkspaceService called');

    return this.http.get<Workspace[]>(`${API_BASE_URL}/utilisateurs/${userId}/Espaces`);
    
  }
}
