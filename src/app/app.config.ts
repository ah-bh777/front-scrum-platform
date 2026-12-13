

import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners
} from '@angular/core';

import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import { firstValueFrom } from 'rxjs';

import Keycloak from 'keycloak-js';
import { provideKeycloak } from 'keycloak-angular';

import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';

import { authInterceptor } from './auth/auth.interceptor';
import { AuthService } from './auth/auth.service';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    provideHttpClient(
      withInterceptors([authInterceptor])
    ),

    provideRouter(routes),

    provideAnimations(),

provideKeycloak({
  config: {
    url: 'http://localhost:8081',
    realm: 'scrum-platform',
    clientId: 'scrum-angular'
  },
  initOptions: {
    onLoad: 'check-sso',
    pkceMethod: 'S256',
    checkLoginIframe: false
  }
}),

    provideAppInitializer(async () => {
      const keycloak = inject(Keycloak);
      const authService = inject(AuthService);

      if (!keycloak.authenticated) {
        return;
      }

      await firstValueFrom(
        authService.loadCurrentUser()
      );
    })
  ]
};
