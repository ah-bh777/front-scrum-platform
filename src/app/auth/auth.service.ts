import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';

import {
  Observable,
  tap
} from 'rxjs';


// ============================================================
// CURRENT USER MODEL
// ============================================================

export interface CurrentUser {

  utilisateurId: number;

  nom: string;

  prenom: string;

  email: string;

}


// ============================================================
// LOGIN REQUEST
// ============================================================

export interface LoginRequest {

  email: string;

  password: string;

}


// ============================================================
// STORAGE KEYS
// ============================================================

const AUTH_STORAGE_KEY =
  'front-scrum-platform-authenticated';

const CURRENT_USER_STORAGE_KEY =
  'front-scrum-platform-current-user';


// ============================================================
// SERVICE
// ============================================================

@Injectable({
  providedIn: 'root'
})
export class AuthService {


  // ==========================================================
  // HTTP
  // ==========================================================

  private readonly http =
    inject(HttpClient);


  // ==========================================================
  // API
  // ==========================================================

  private readonly API =
    'http://localhost:8080/api/auth';


  // ==========================================================
  // AUTHENTICATION STATE
  // ==========================================================

  private readonly authenticatedState =
    signal(
      this.readInitialState()
    );


  // ==========================================================
  // CURRENT USER STATE
  // ==========================================================

  private readonly currentUserState =
    signal<CurrentUser | null>(
      this.readInitialUser()
    );


  // ==========================================================
  // PUBLIC AUTHENTICATION STATE
  // ==========================================================

  readonly isAuthenticated =
    computed(() =>
      this.authenticatedState()
    );


  // ==========================================================
  // PUBLIC CURRENT USER
  // ==========================================================

  readonly currentUser =
    computed(() =>
      this.currentUserState()
    );


  // ==========================================================
  // LOGIN
  // ==========================================================

  login(
    request: LoginRequest
  ): Observable<CurrentUser> {

    return this.http
      .post<CurrentUser>(
        `${this.API}/login`,
        request
      )
      .pipe(

        tap(user => {

          // ----------------------------------------------------
          // Store authentication state
          // ----------------------------------------------------

          this.authenticatedState.set(
            true
          );


          // ----------------------------------------------------
          // Store current user
          // ----------------------------------------------------

          this.currentUserState.set(
            user
          );


          // ----------------------------------------------------
          // Persist authentication
          // ----------------------------------------------------

          localStorage.setItem(
            AUTH_STORAGE_KEY,
            'true'
          );


          // ----------------------------------------------------
          // Persist current user
          // ----------------------------------------------------

          localStorage.setItem(
            CURRENT_USER_STORAGE_KEY,
            JSON.stringify(user)
          );


          console.log(
            'Logged-in user:',
            user
          );

        })

      );

  }


  // ==========================================================
  // SIGN OUT
  // ==========================================================

  signOut(): void {

    this.authenticatedState.set(
      false
    );

    this.currentUserState.set(
      null
    );


    localStorage.removeItem(
      AUTH_STORAGE_KEY
    );

    localStorage.removeItem(
      CURRENT_USER_STORAGE_KEY
    );

  }


  // ==========================================================
  // CURRENT USER ID
  // ==========================================================

  readonly userId =
    computed<number | null>(() =>
      this.currentUser()?.utilisateurId
      ?? null
    );


  // ==========================================================
  // INITIAL AUTH STATE
  // ==========================================================

  private readInitialState(): boolean {

    return localStorage.getItem(
      AUTH_STORAGE_KEY
    ) === 'true';

  }


  // ==========================================================
  // INITIAL USER
  // ==========================================================

  private readInitialUser():
    CurrentUser | null {

    const storedUser =
      localStorage.getItem(
        CURRENT_USER_STORAGE_KEY
      );


    if (!storedUser) {

      return null;

    }


    try {

      return JSON.parse(
        storedUser
      ) as CurrentUser;

    } catch (error) {

      console.error(
        'Unable to restore current user:',
        error
      );

      localStorage.removeItem(
        CURRENT_USER_STORAGE_KEY
      );

      return null;

    }

  }

}