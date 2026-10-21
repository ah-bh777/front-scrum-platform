import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';

import { AuthService } from '../../../auth/auth.service';
import { WorkspaceMemberService } from '../services/workspace-member.service';

import {
  WorkspaceMember,
  RoleEspace
} from '../models/workspace-member.model';

@Component({
  selector: 'app-workspace-members-page',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    FormsModule
  ],
  templateUrl: './workspace-members-page.component.html',
  styleUrl: './workspace-members-page.component.css'
})
export class WorkspaceMembersPageComponent {

  private readonly memberService = inject(WorkspaceMemberService);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  private readonly workspaceRoute =
    this.route.pathFromRoot.find(
      route => route.snapshot.paramMap.has('espaceId')
    ) ?? this.route;

  private readonly routeParams = toSignal(
    this.workspaceRoute.paramMap,
    {
      initialValue: this.workspaceRoute.snapshot.paramMap
    }
  );

  readonly espaceId = computed(() => {
    const value = this.routeParams().get('espaceId');
    const id = Number(value);

    return value !== null && Number.isInteger(id) && id > 0
      ? id
      : null;
  });

  readonly currentUserId = computed(() => this.auth.userId());

  readonly members = signal<WorkspaceMember[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly searchTerm = signal('');

  readonly actionLoading = signal(false);
  readonly actionError = signal<string | null>(null);

  readonly currentMember = computed(() =>
    this.members().find(
      member => member.utilisateurId === this.currentUserId()
    ) ?? null
  );

  readonly isScrumMaster = computed(() =>
    this.currentMember()?.role === 'SCRUM_MASTER'
  );

  readonly filteredMembers = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();

    if (!search) {
      return this.members();
    }

    return this.members().filter(member => {
      const fullName = `${member.prenom} ${member.nom}`.toLowerCase();
      const reverseName = `${member.nom} ${member.prenom}`.toLowerCase();
      const email = member.email.toLowerCase();
      const role = this.getRoleLabel(member.role).toLowerCase();

      return (
        fullName.includes(search) ||
        reverseName.includes(search) ||
        email.includes(search) ||
        role.includes(search)
      );
    });
  });

readonly showInviteForm = signal(false);
readonly inviteEmail = signal('');
readonly inviteRole = signal<'MEMBRE' | 'PRODUCT_OWNER'>('MEMBRE');

submitInvitation(): void {
  const email = this.inviteEmail().trim();
  const role = this.inviteRole();

  if (!email || this.actionLoading()) {
    return;
  }

  this.inviteMember(email, role);
}

onRoleChange(member: WorkspaceMember, event: Event): void {
  const select = event.target as HTMLSelectElement;
  const role = select.value;

  if (role !== 'MEMBRE' && role !== 'PRODUCT_OWNER') {
    select.value = member.role;
    return;
  }

  if (role === member.role) {
    return;
  }

  this.changeRole(member, role);
}

  constructor() {
    effect(() => {
      const id = this.espaceId();

      if (id !== null) {
        this.loadMembers(id);
      } else {
        this.members.set([]);
        this.loading.set(false);
        this.error.set('Espace de travail introuvable.');
      }
    });
  }

  loadMembers(espaceId = this.espaceId()): void {
    if (espaceId === null) {
      this.error.set('Espace de travail introuvable.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.memberService.getMembers(espaceId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (members: WorkspaceMember[]) => {
          if (this.espaceId() !== espaceId) {
            return;
          }

          this.members.set(members);
          this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          if (this.espaceId() !== espaceId) {
            return;
          }

          this.error.set(
            this.getErrorMessage(
              err,
              'Impossible de charger les membres de cet espace.'
            )
          );

          this.loading.set(false);
        }
      });
  }

  inviteMember(
    email: string,
    role: 'MEMBRE' | 'PRODUCT_OWNER'
  ): void {
    const espaceId = this.espaceId();
    const inviteurId = this.currentUserId();

    if (
      espaceId === null ||
      inviteurId == null ||
      !this.isScrumMaster() ||
      this.actionLoading()
    ) {
      return;
    }

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      this.actionError.set('Veuillez saisir une adresse e-mail.');
      return;
    }

    this.actionLoading.set(true);
    this.actionError.set(null);

    this.memberService.inviteMember(espaceId, {
      inviteurId,
      email: normalizedEmail,
      role
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.actionLoading.set(false);

          this.snackBar.open(
            'Invitation envoyée avec succès.',
            'Fermer',
            { duration: 3000 }
          );

          this.loadMembers(espaceId);
        },
        error: (err: HttpErrorResponse) => {
          this.actionLoading.set(false);

          this.actionError.set(
            this.getErrorMessage(
              err,
              "Impossible d'envoyer l'invitation."
            )
          );
        }
      });
  }

  changeRole(
    member: WorkspaceMember,
    role: 'MEMBRE' | 'PRODUCT_OWNER'
  ): void {
    const espaceId = this.espaceId();
    const acteurId = this.currentUserId();

    if (
      espaceId === null ||
      acteurId == null ||
      !this.isScrumMaster() ||
      member.role === 'SCRUM_MASTER' ||
      this.actionLoading()
    ) {
      return;
    }

    if (member.role === role) {
      return;
    }

    this.actionLoading.set(true);
    this.actionError.set(null);

    this.memberService.changeRole(
      espaceId,
      member.utilisateurId,
      {
        acteurId,
        role
      }
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.actionLoading.set(false);
          this.loadMembers(espaceId);

          this.snackBar.open(
            'Rôle modifié avec succès.',
            'Fermer',
            { duration: 3000 }
          );
        },
        error: (err: HttpErrorResponse) => {
          this.actionLoading.set(false);

          this.actionError.set(
            this.getErrorMessage(
              err,
              'Impossible de modifier le rôle.'
            )
          );
        }
      });
  }

  removeMember(member: WorkspaceMember): void {
    const espaceId = this.espaceId();
    const acteurId = this.currentUserId();

    if (
      espaceId === null ||
      acteurId == null ||
      !this.isScrumMaster() ||
      member.role === 'SCRUM_MASTER' ||
      member.utilisateurId === acteurId ||
      this.actionLoading()
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Voulez-vous vraiment retirer ${member.prenom} ${member.nom} de cet espace ?`
    );

    if (!confirmed) {
      return;
    }

    this.actionLoading.set(true);
    this.actionError.set(null);

    this.memberService.removeMember(
      espaceId,
      member.utilisateurId,
      { acteurId }
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.actionLoading.set(false);
          this.loadMembers(espaceId);

          this.snackBar.open(
            'Membre retiré avec succès.',
            'Fermer',
            { duration: 3000 }
          );
        },
        error: (err: HttpErrorResponse) => {
          this.actionLoading.set(false);

          this.actionError.set(
            this.getErrorMessage(
              err,
              'Impossible de retirer ce membre.'
            )
          );
        }
      });
  }

  leaveWorkspace(): void {
    const espaceId = this.espaceId();
    const utilisateurId = this.currentUserId();

    if (
      espaceId === null ||
      utilisateurId == null ||
      !this.currentMember() ||
      this.isScrumMaster() ||
      this.actionLoading()
    ) {
      return;
    }

    const confirmed = window.confirm(
      'Voulez-vous vraiment quitter cet espace de travail ?'
    );

    if (!confirmed) {
      return;
    }

    this.actionLoading.set(true);
    this.actionError.set(null);

    this.memberService.leaveWorkspace(espaceId, {
      utilisateurId
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.actionLoading.set(false);

          this.snackBar.open(
            "Vous avez quitté l'espace.",
            'Fermer',
            { duration: 3000 }
          );

          this.router.navigate(['/dashboard']);
        },
        error: (err: HttpErrorResponse) => {
          this.actionLoading.set(false);

          this.actionError.set(
            this.getErrorMessage(
              err,
              "Impossible de quitter l'espace."
            )
          );
        }
      });
  }

  setSearchTerm(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  resetFilters(): void {
    this.searchTerm.set('');
  }

  getRoleLabel(role: RoleEspace): string {
    switch (role) {
      case 'SCRUM_MASTER':
        return 'Scrum Master';

      case 'PRODUCT_OWNER':
        return 'Product Owner';

      case 'MEMBRE':
        return 'Membre';
    }
  }

  getRoleIcon(role: RoleEspace): string {
    switch (role) {
      case 'SCRUM_MASTER':
        return 'workspace_premium';

      case 'PRODUCT_OWNER':
        return 'inventory_2';

      case 'MEMBRE':
        return 'person';
    }
  }

  getInitials(member: WorkspaceMember): string {
    return member.initials;
  }

  getStatusLabel(status: WorkspaceMember['status']): string {
    return status === 'ACTIVE' ? 'Actif' : status;
  }

  private getErrorMessage(
    error: HttpErrorResponse,
    fallback: string
  ): string {
    const message = error.error?.message;

    return typeof message === 'string' && message.trim()
      ? message
      : fallback;
  }
}