import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import {
  DatePipe,
  JsonPipe
} from '@angular/common';

import { MatIconModule } from '@angular/material/icon';

import { ProfileService } from '../../pages/workspace-components/services/ProfileService';

import { UserProfile } from '../../pages/workspace-components/models/user-profile.model';

import { ProfileDrawer } from './profile-drawer/profile-drawer';

import { AuthService } from '../../auth/auth.service';

type ProfileSection =
  | 'workspaces'
  | 'invitations'
  | 'actions'
  | 'ceremonies'
  | 'notifications';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    MatIconModule,
    DatePipe,
    JsonPipe,
    ProfileDrawer
  ],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css'
})
export class ProfilePage implements OnInit {

  private readonly profileService =
    inject(ProfileService);

  private readonly auth =
    inject(AuthService);

  readonly profile =
    signal<UserProfile | null>(null);

  readonly loading =
    signal(true);

  readonly error =
    signal<string | null>(null);

  readonly drawerOpen =
    signal(false);

  readonly activeSection =
    signal<ProfileSection>('workspaces');

  readonly navigationItems: {
    id: ProfileSection;
    label: string;
    icon: string;
  }[] = [

    {
      id: 'workspaces',
      label: 'Espaces de travail',
      icon: 'business'
    },

    {
      id: 'invitations',
      label: 'Invitations',
      icon: 'mail_outline'
    },

    {
      id: 'actions',
      label: 'Actions à réaliser',
      icon: 'task_alt'
    },

    {
      id: 'ceremonies',
      label: 'Cérémonies',
      icon: 'groups'
    },

    {
      id: 'notifications',
      label: 'Notifications',
      icon: 'notifications_none'
    }

  ];

  ngOnInit(): void {
    this.loadProfile();
  }

  selectSection(
    section: ProfileSection
  ): void {

    this.activeSection.set(section);
  }

  openDrawer(): void {
    this.drawerOpen.set(true);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  private loadProfile(): void {

    const userId = this.auth.userId();

    if (userId === null) {

      this.error.set(
        'Utilisateur non connecté.'
      );

      this.loading.set(false);

      return;
    }

    this.profileService
      .getUserProfile(userId)
      .subscribe({

        next: (profile) => {

          this.profile.set(profile);

          this.loading.set(false);
        },

        error: (error) => {

          console.error(
            'Failed to load profile:',
            error
          );

          this.error.set(
            'Impossible de charger votre profil.'
          );

          this.loading.set(false);
        }

      });
  }
}