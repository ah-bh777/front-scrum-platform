
import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import Keycloak from 'keycloak-js';
import { catchError, map, of } from 'rxjs';

import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const keycloak = inject(Keycloak);
  const router = inject(Router);
  const authService = inject(AuthService);

  if (!keycloak.authenticated) {
    return router.parseUrl('/login');
  }

  if (authService.userId() !== null) {
    authService.startTokenRefresh();
    return true;
  }

  return authService.loadCurrentUser().pipe(
    map(() => {
      authService.startTokenRefresh();
      return true;
    }),
    catchError(error => {
      console.error('Failed to initialize authenticated user:', error);

      return of(router.parseUrl('/login'));
    })
  );
};

export const guestGuard: CanMatchFn = () => {
  const keycloak = inject(Keycloak);
  const router = inject(Router);

  return keycloak.authenticated
    ? router.parseUrl('/dashboard')
    : true;
};
