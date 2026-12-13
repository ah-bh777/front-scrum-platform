
import { Component, OnInit, inject } from '@angular/core';
import Keycloak from 'keycloak-js';

@Component({
  selector: 'app-login-page',
  standalone: true,
  template: ''
})
export class LoginPageComponent implements OnInit {

  private readonly keycloak = inject(Keycloak);

  async ngOnInit(): Promise<void> {
    if (this.keycloak.authenticated) {
      window.location.replace('/dashboard');
      return;
    }

    try {
      await this.keycloak.login({
        redirectUri: `${window.location.origin}/dashboard`
      });
    } catch (error) {
      console.error('Keycloak login failed:', error);
    }
  }
}
