import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { HttpClient } from '@angular/common/http';

interface WorkspaceMember {
  utilisateurId: number;
  nom: string;
  prenom: string;
  email: string;
  initials: string;
  role: 'SCRUM_MASTER' | 'PRODUCT_OWNER' | 'MEMBRE' | 'OBSERVATEUR';
  rejointA: string;
  status: 'ACTIVE' | 'INACTIVE';
}

@Component({
  selector: 'app-workspace-sprint-backlog-page',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule
  ],
  templateUrl: './workspace-members-page.component.html',
  styleUrl: './workspace-members-page.component.css',
})
export class WorkspaceMembersPageComponent implements OnInit {

  private readonly http = inject(HttpClient);

  private readonly API =
    'http://localhost:8080/api/espaces';

  readonly members = signal<WorkspaceMember[]>([]);

  readonly loading = signal(false);

  readonly error = signal<string | null>(null);

  readonly searchTerm = signal('');

  /**
   * Members displayed after applying the search.
   */
  readonly filteredMembers = computed(() => {

    const search = this.searchTerm()
      .trim()
      .toLowerCase();

    const members = this.members();

    // No search → show everyone
    if (!search) {
      return members;
    }

    return members.filter(member => {

      const fullName =
        `${member.prenom} ${member.nom}`.toLowerCase();

      const reverseName =
        `${member.nom} ${member.prenom}`.toLowerCase();

      const email =
        member.email?.toLowerCase() ?? '';

      const role =
        this.getRoleLabel(member.role).toLowerCase();

      return (
        fullName.includes(search) ||
        reverseName.includes(search) ||
        email.includes(search) ||
        role.includes(search)
      );

    });

  });


  ngOnInit(): void {
    this.loadMembers(1);
  }


  loadMembers(espaceId: number): void {

    this.loading.set(true);
    this.error.set(null);

    this.http
      .get<WorkspaceMember[]>(
        `${this.API}/${espaceId}/members`
      )
      .subscribe({

        next: (members) => {

          this.members.set(members);

          this.loading.set(false);

        },

        error: (err) => {

          console.error(err);

          this.error.set(
            'Impossible de charger les membres de cet espace.'
          );

          this.loading.set(false);

        }

      });

  }


  setSearchTerm(event: Event): void {

    const input =
      event.target as HTMLInputElement;

    this.searchTerm.set(input.value);

  }


  resetFilters(): void {

    this.searchTerm.set('');

  }


  getRoleLabel(role: WorkspaceMember['role']): string {

    switch (role) {

      case 'SCRUM_MASTER':
        return 'Scrum Master';

      case 'PRODUCT_OWNER':
        return 'Product Owner';

      case 'MEMBRE':
        return 'Membre';

      case 'OBSERVATEUR':
        return 'Observateur';

      default:
        return role;

    }

  }


  getRoleIcon(role: WorkspaceMember['role']): string {

    switch (role) {

      case 'SCRUM_MASTER':
        return 'workspace_premium';

      case 'PRODUCT_OWNER':
        return 'inventory_2';

      case 'MEMBRE':
        return 'person';

      case 'OBSERVATEUR':
        return 'visibility';

      default:
        return 'person';

    }

  }


  getInitials(member: WorkspaceMember): string {

    if (member.initials) {
      return member.initials;
    }

    return (
      `${member.prenom?.charAt(0) ?? ''}` +
      `${member.nom?.charAt(0) ?? ''}`
    ).toUpperCase();

  }


  getStatusLabel(status: WorkspaceMember['status']): string {

    return status === 'ACTIVE'
      ? 'Actif'
      : 'Inactif';

  }

}