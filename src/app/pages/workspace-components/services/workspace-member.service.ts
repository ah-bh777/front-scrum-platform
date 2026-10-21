import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  WorkspaceMember,
  InviteMemberRequest,
  ChangeMemberRoleRequest,
  RemoveMemberRequest,
  LeaveWorkspaceRequest
} from '../models/workspace-member.model';

@Injectable({
  providedIn: 'root'
})
export class WorkspaceMemberService {

  private readonly http = inject(HttpClient);

  private readonly API = 'http://localhost:8080/api/espaces';

  getMembers(espaceId: number): Observable<WorkspaceMember[]> {
    return this.http.get<WorkspaceMember[]>(
      `${this.API}/${espaceId}/members`
    );
  }

  inviteMember(
    espaceId: number,
    request: InviteMemberRequest
  ): Observable<unknown> {
    return this.http.post<unknown>(
      `${this.API}/${espaceId}/invitations`,
      request
    );
  }

  changeRole(
    espaceId: number,
    membreId: number,
    request: ChangeMemberRoleRequest
  ): Observable<void> {
    return this.http.patch<void>(
      `${this.API}/${espaceId}/members/${membreId}/role`,
      request
    );
  }

  removeMember(
    espaceId: number,
    membreId: number,
    request: RemoveMemberRequest
  ): Observable<void> {
    return this.http.request<void>(
      'DELETE',
      `${this.API}/${espaceId}/members/${membreId}`,
      { body: request }
    );
  }

  leaveWorkspace(
    espaceId: number,
    request: LeaveWorkspaceRequest
  ): Observable<void> {
    return this.http.request<void>(
      'DELETE',
      `${this.API}/${espaceId}/members/me`,
      { body: request }
    );
  }
}