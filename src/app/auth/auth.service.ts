import { Injectable, computed, signal } from '@angular/core';

const AUTH_STORAGE_KEY = 'front-scrum-platform-authenticated';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly authenticatedState = signal(this.readInitialState());

  readonly isAuthenticated = computed(() => this.authenticatedState());

  signIn(): void {
    this.authenticatedState.set(true);
    localStorage.setItem(AUTH_STORAGE_KEY, 'true');
  }

  signOut(): void {
    this.authenticatedState.set(false);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  private readInitialState(): boolean {
    return localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
  }
}
