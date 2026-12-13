
import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { DatePipe } from '@angular/common';

import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';

import { forkJoin, switchMap, finalize } from 'rxjs';

import Keycloak from 'keycloak-js';

import { AuthService } from '../../auth/auth.service';

import { ProfileService } from '../../pages/workspace-components/services/ProfileService';

import {
  UserProfile,
  PersonalProfile,
  UpdateMyProfileRequest
} from '../../pages/workspace-components/models/user-profile.model';

type ProfileTab =
  | 'account'
  | 'activity'
  | 'security';

type ProfileSection =
  | 'workspaces'
  | 'invitations'
  | 'actions'
  | 'ceremonies'
  | 'notifications';

type ProfileField =
  | 'nom'
  | 'prenom'
  | 'telephone';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    MatIconModule,
    DatePipe,
    ReactiveFormsModule
  ],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css'
})
export class ProfilePage implements OnInit {

  private readonly profileService = inject(ProfileService);
  private readonly auth = inject(AuthService);
  private readonly keycloak = inject(Keycloak);
  private readonly fb = inject(FormBuilder);

  private readonly namePattern =
    /^(?=(?:[^\p{L}]*\p{L}){3})[\p{L} '’\-]+$/u;

  private readonly phonePattern =
    /^(06|07)[0-9]{8}$/;

  readonly profile = signal<UserProfile | null>(null);
  readonly personalProfile = signal<PersonalProfile | null>(null);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly editing = signal(false);

  readonly error = signal<string | null>(null);
  readonly saveError = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly activeTab = signal<ProfileTab>('account');

  readonly activeSection =
    signal<ProfileSection>('workspaces');

  readonly form = this.fb.nonNullable.group({
    nom: [
      '',
      [
        Validators.required,
        Validators.pattern(this.namePattern)
      ]
    ],
    prenom: [
      '',
      [
        Validators.required,
        Validators.pattern(this.namePattern)
      ]
    ],
    telephone: [
      '',
      [
        Validators.pattern(this.phonePattern)
      ]
    ]
  });

  readonly tabs: {
    id: ProfileTab;
    label: string;
    icon: string;
  }[] = [
    {
      id: 'account',
      label: 'Mon compte',
      icon: 'person_outline'
    },
    {
      id: 'activity',
      label: 'Mon activité',
      icon: 'insights'
    },
    {
      id: 'security',
      label: 'Sécurité',
      icon: 'shield'
    }
  ];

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

  selectTab(tab: ProfileTab): void {
    this.activeTab.set(tab);
  }

  selectSection(section: ProfileSection): void {
    this.activeSection.set(section);
  }

  startEditing(): void {
    const personal = this.personalProfile();

    if (!personal || this.saving()) {
      return;
    }

    this.form.reset({
      nom: personal.nom,
      prenom: personal.prenom,
      telephone: personal.telephone ?? ''
    });

    this.saveError.set(null);
    this.successMessage.set(null);
    this.editing.set(true);
  }

  cancelEditing(): void {
    if (this.saving()) {
      return;
    }

    this.form.reset();
    this.editing.set(false);
    this.saveError.set(null);
  }

  isFieldInvalid(field: ProfileField): boolean {
    const control = this.form.controls[field];

    return control.invalid &&
      (control.dirty || control.touched);
  }

  getFieldError(field: ProfileField): string {
    const control = this.form.controls[field];

    if (control.hasError('server')) {
      return control.getError('server');
    }

    if (control.hasError('required')) {
      if (field === 'nom') {
        return 'Le nom est obligatoire.';
      }

      if (field === 'prenom') {
        return 'Le prénom est obligatoire.';
      }
    }

    if (control.hasError('pattern')) {
      if (field === 'nom') {
        return 'Le nom doit contenir au moins 3 lettres et uniquement des lettres, espaces, tirets ou apostrophes.';
      }

      if (field === 'prenom') {
        return 'Le prénom doit contenir au moins 3 lettres et uniquement des lettres, espaces, tirets ou apostrophes.';
      }

      if (field === 'telephone') {
        return 'Le téléphone doit contenir exactement 10 chiffres et commencer par 06 ou 07.';
      }
    }

    return '';
  }

  private handleValidationErrors(
    error: HttpErrorResponse
  ): void {

    const errors = error.error?.errors;

    if (
      error.status !== 400 ||
      !errors ||
      typeof errors !== 'object'
    ) {
      this.saveError.set(
        'Impossible de mettre à jour le profil. Veuillez réessayer.'
      );
      return;
    }

    const fields: ProfileField[] = [
      'nom',
      'prenom',
      'telephone'
    ];

    let hasFieldErrors = false;

    for (const field of fields) {
      const message = errors[field];

      if (typeof message === 'string') {
        const control = this.form.controls[field];

        control.setErrors({
          ...control.errors,
          server: message
        });

        control.markAsTouched();

        hasFieldErrors = true;
      }
    }

    if (!hasFieldErrors) {
      this.saveError.set(
        error.error?.message ??
        'Les données du profil sont invalides.'
      );
    }
  }

  saveProfile(): void {
    if (this.saving() || !this.editing()) {
      return;
    }

    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();

    const request: UpdateMyProfileRequest = {
      nom: values.nom.trim(),
      prenom: values.prenom.trim(),
      telephone: values.telephone.trim()
    };

    this.saving.set(true);
    this.saveError.set(null);
    this.successMessage.set(null);

    let updateCompleted = false;

    this.profileService.updateMyProfile(request).pipe(
      switchMap(() => {
        updateCompleted = true;

        return forkJoin({
          personal: this.profileService.getPersonalProfile(),
          activity: this.profileService.getUserProfile(),
          currentUser: this.auth.loadCurrentUser()
        });
      }),
      finalize(() => this.saving.set(false))
    ).subscribe({
      next: ({ personal, activity }) => {
        this.personalProfile.set(personal);
        this.profile.set(activity);

        this.form.reset({
          nom: personal.nom,
          prenom: personal.prenom,
          telephone: personal.telephone ?? ''
        });

        this.editing.set(false);

        this.successMessage.set(
          'Votre profil a été mis à jour avec succès.'
        );
      },
      error: (error: HttpErrorResponse) => {
        if (updateCompleted) {
          this.saveError.set(
            'Votre profil a été enregistré, mais son actualisation a échoué.'
          );
          return;
        }

        this.handleValidationErrors(error);
      }
    });
  }

  async changeEmail(): Promise<void> {
    await this.keycloak.login({
      action: 'UPDATE_EMAIL',
      redirectUri: `${window.location.origin}/dashboard/profile`
    });
  }

  async changePassword(): Promise<void> {
    await this.keycloak.login({
      action: 'UPDATE_PASSWORD',
      redirectUri: `${window.location.origin}/dashboard/profile`
    });
  }

  loadProfile(): void {
    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      activity: this.profileService.getUserProfile(),
      personal: this.profileService.getPersonalProfile()
    }).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: ({ activity, personal }) => {
        this.profile.set(activity);
        this.personalProfile.set(personal);
      },
      error: () => {
        this.error.set(
          'Impossible de charger votre profil.'
        );
      }
    });
  }
}
