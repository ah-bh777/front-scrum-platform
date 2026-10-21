import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { UserProfile } from '../models/user-profile.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private readonly http = inject(HttpClient);

  private readonly API_BASE_URL = 'http://localhost:8080/api';

  getUserProfile(userId: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(
      `${this.API_BASE_URL}/utilisateurs/${userId}/profile`
    );
  }
}