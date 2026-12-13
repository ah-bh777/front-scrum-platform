
import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';

import { HttpClient, HttpHeaders } from '@angular/common/http';
import Keycloak from 'keycloak-js';
import { Observable, defer, from, map, switchMap, tap } from 'rxjs';

export interface CurrentUser {
  utilisateurId: number;
  nom: string;
  prenom: string;
  email: string;
}

interface AuthenticatedUserResponse {
  id: number;
  nom: string;
  prenom: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly keycloak = inject(Keycloak);

  private readonly API = 'http://localhost:8080/api/utilisateurs';

  private readonly currentUserState = signal<CurrentUser | null>(null);

  private refreshPromise: Promise<string> | null = null;
  private refreshTimer: ReturnType<typeof setInterval> | null = null;
  private loginRedirectStarted = false;
  private loggingOut = false;

  readonly currentUser = computed(() => this.currentUserState());

  readonly isAuthenticated = computed(
    () => this.keycloak.authenticated === true
  );

  readonly userId = computed(
    () => this.currentUserState()?.utilisateurId ?? null
  );

  async getValidAccessToken(minValidity = 120): Promise<string> {
    if (this.loggingOut) {
      throw new Error('Logout in progress');
    }

    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const operation = this.obtainValidAccessToken(minValidity);

    this.refreshPromise = operation;

    try {
      return await operation;
    } finally {
      if (this.refreshPromise === operation) {
        this.refreshPromise = null;
      }
    }
  }

  private async obtainValidAccessToken(
    minValidity: number
  ): Promise<string> {
    if (!this.keycloak.authenticated || !this.keycloak.token) {
      await this.redirectToLogin();
      throw new Error('Authentication required');
    }

    if (!this.keycloak.refreshToken) {
      if (!this.keycloak.isTokenExpired(minValidity)) {
        return this.keycloak.token;
      }

      await this.redirectToLogin();
      throw new Error('No renewable Keycloak session');
    }

    try {
      await this.keycloak.updateToken(minValidity);

      const token = this.keycloak.token;

      if (!token) {
        throw new Error('No access token available');
      }

      return token;
    } catch (error) {
      console.error('Keycloak token renewal failed:', error);

      await this.redirectToLogin();

      throw error;
    }
  }

  startTokenRefresh(): void {
    if (this.refreshTimer || !this.keycloak.authenticated) {
      return;
    }

    this.refreshTimer = setInterval(() => {
      void this.getValidAccessToken().catch(error => {
        console.error('Periodic token renewal failed:', error);
      });
    }, 60000);
  }

  stopTokenRefresh(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  private async redirectToLogin(): Promise<void> {
    if (this.loginRedirectStarted || this.loggingOut) {
      return;
    }

    this.loginRedirectStarted = true;
    this.stopTokenRefresh();

    try {
      await this.keycloak.login({
        redirectUri: window.location.href
      });
    } catch (error) {
      this.loginRedirectStarted = false;
      console.error('Keycloak login redirect failed:', error);
      throw error;
    }
  }

  loadCurrentUser(): Observable<CurrentUser> {
    return defer(() => from(this.getValidAccessToken())).pipe(
      switchMap(token =>
        this.http.get<AuthenticatedUserResponse>(
          `${this.API}/me`,
          {
            headers: new HttpHeaders({
              Authorization: `Bearer ${token}`
            })
          }
        )
      ),
      map(response => ({
        utilisateurId: response.id,
        nom: response.nom,
        prenom: response.prenom,
        email: response.email
      })),
      tap(user => this.currentUserState.set(user))
    );
  }

  async signOut(): Promise<void> {
    this.loggingOut = true;
    this.stopTokenRefresh();
    this.currentUserState.set(null);

    localStorage.removeItem('front-scrum-platform-authenticated');
    localStorage.removeItem('front-scrum-platform-current-user');

    await this.keycloak.logout({
      redirectUri: `${window.location.origin}/login`
    });
  }
}
