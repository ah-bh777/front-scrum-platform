import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  UserProfile,
  PersonalProfile,
  UpdateMyProfileRequest,
  CurrentUserDTO
} from '../models/user-profile.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private readonly http = inject(HttpClient);

  private readonly API_BASE_URL =
    'http://localhost:8080/api/utilisateurs';

  getUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(
      `${this.API_BASE_URL}/me/activity`
    );
  }

  getPersonalProfile(): Observable<PersonalProfile> {
    return this.http.get<PersonalProfile>(
      `${this.API_BASE_URL}/me/profile`
    );
  }

  updateMyProfile(
    request: UpdateMyProfileRequest
  ): Observable<CurrentUserDTO> {
    return this.http.put<CurrentUserDTO>(
      `${this.API_BASE_URL}/me/profile`,
      request
    );
  }
}