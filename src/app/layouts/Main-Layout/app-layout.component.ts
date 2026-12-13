
import {
  ChangeDetectionStrategy,
  DestroyRef,
  Component,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';

import { DOCUMENT } from '@angular/common';

import {
  ActivatedRoute,
  Router,
  RouterModule,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { NotificationBellComponent } from './notifications/notification-bell/notification-bell';
import { NotificationService } from './notifications/notification.service.ts';

import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { AuthService } from '../../auth/auth.service';
import { Workspace } from '../../workspaces/workspace.model';
import { WorkspaceService } from '../../workspaces/workspace.service';
import { CreateWorkspaceDialog } from '../../pages/create-workspace-dialog/create-workspace-dialog';

type ThemeMode = 'light' | 'dark';

interface NavChild {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly route: string;
  readonly exact?: boolean;
}

interface NavGroup {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly children: readonly NavChild[];
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    RouterModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NotificationBellComponent,
    MatSidenavModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBadgeModule,
    MatDividerModule,
    MatTooltipModule
  ],
  templateUrl: './app-layout.component.html',
  styleUrl: './app-layout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppLayoutComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly document = inject(DOCUMENT);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly workspaceService = inject(WorkspaceService);
  private readonly notificationService = inject(NotificationService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly workspaceName = 'Front Scrum Platform';

  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap
  });

  readonly currentUserId = computed(() => this.auth.userId());

  readonly userName = computed(() => {
    const user = this.auth.currentUser();

    return user
      ? `${user.prenom ?? ''} ${user.nom ?? ''}`.trim()
      : '';
  });

  readonly searchQuery = signal('');
  readonly collapsed = signal(false);
  readonly mobileDrawerOpen = signal(false);
  readonly theme = signal<ThemeMode>(this.readStoredTheme());

readonly workspaces = this.workspaceService.workspaces;
  readonly workspaceLoading = signal(true);
  readonly workspaceError = signal<string | null>(null);

  readonly notifications = this.notificationService.notifications;
  readonly notificationCount = this.notificationService.unreadCount;
  readonly notificationLoading = this.notificationService.loading;
  readonly notificationError = this.notificationService.error;
  readonly notificationConnected = this.notificationService.connected;

  readonly expandedGroups = signal<Record<string, boolean>>({
    workspace: true,
    ceremonies: false,
    reports: false,
    settings: false
  });

  readonly activeWorkspaceId = computed(() => {
    const rawId = this.routeParams().get('espaceId');
    const id = Number(rawId);

    return rawId === null || Number.isNaN(id)
      ? null
      : id;
  });

  readonly userRole = computed(() => {
    const workspaces = this.workspaces();
    const activeWorkspaceId = this.activeWorkspaceId();

    const membership =
      activeWorkspaceId === null
        ? workspaces[0]
        : workspaces.find(
            workspace => workspace.espaceId === activeWorkspaceId
          ) ?? workspaces[0];

    return membership
      ? this.formatRole(membership.role)
      : '';
  });

  readonly workspaceNavItems = computed<readonly NavChild[]>(() =>
    this.workspaces().map(workspace => ({
      id: `workspace-${workspace.espaceId}`,
      label: workspace.nom,
      icon: 'folder',
      route: `/workspace/${workspace.espaceId}`,
      exact: true
    }))
  );

  readonly navItems: readonly NavGroup[] = [
    {
      id: 'ceremonies',
      label: 'Ceremonies',
      icon: 'event_note',
      children: [
        {
          id: 'sprint-planning',
          label: 'Sprint Planning',
          icon: 'event_note',
          route: '/dashboard/sprint-planning',
          exact: true
        },
        {
          id: 'planning-poker',
          label: 'Planning Poker',
          icon: 'casino',
          route: '/dashboard/planning-poker',
          exact: true
        },
        {
          id: 'daily-scrum',
          label: 'Daily Scrum',
          icon: 'groups',
          route: '/dashboard/daily-scrum',
          exact: true
        },
        {
          id: 'retrospectives',
          label: 'Retrospectives',
          icon: 'repeat',
          route: '/dashboard/retrospectives',
          exact: true
        },
        {
          id: 'action-items',
          label: 'Action Items',
          icon: 'checklist',
          route: '/dashboard/action-items',
          exact: true
        }
      ]
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: 'bar_chart',
      children: [
        {
          id: 'reports',
          label: 'Reports',
          icon: 'bar_chart',
          route: '/dashboard/reports',
          exact: true
        }
      ]
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: 'settings',
      children: [
        {
          id: 'settings',
          label: 'Settings',
          icon: 'settings',
          route: '/dashboard/settings',
          exact: true
        }
      ]
    }
  ];

  readonly isHandset = signal(false);

  readonly drawerMode = computed(() =>
    this.isHandset() ? 'over' : 'side'
  );

  readonly drawerOpened = computed(() =>
    this.isHandset() ? this.mobileDrawerOpen() : true
  );

  readonly compactNavigation = computed(() =>
    this.collapsed() && !this.isHandset()
  );

  readonly shellWidth = computed(() => {
    if (this.isHandset()) {
      return 'min(85vw, 16.5rem)';
    }

    return this.collapsed() ? '72px' : '250px';
  });

  readonly drawerToggleLabel = computed(() =>
    this.isHandset()
      ? 'Open workspace navigation'
      : this.collapsed()
        ? 'Expand workspace navigation'
        : 'Collapse workspace navigation'
  );

  constructor() {
      this.initializeCurrentUser();
    effect(() => {
      const userId = this.currentUserId();

      if (userId === null) {
        this.workspaces.set([]);
        this.workspaceLoading.set(false);
        return;
      }

      this.loadWorkspaces(userId);
    });

    effect(() => {
      const userId = this.currentUserId();

      if (userId === null) {
        this.notificationService.disconnect();
        return;
      }

      this.notificationService.connect(userId);
    });

    this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.Tablet])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(state => {
        const isHandset = state.breakpoints[Breakpoints.Handset];
        const isTablet = state.breakpoints[Breakpoints.Tablet];

        this.isHandset.set(isHandset);
        this.collapsed.set(!isHandset && isTablet);

        if (isHandset) {
          this.mobileDrawerOpen.set(false);
        }
      });
      

    effect(() => {
      const mode = this.theme();

      this.document.documentElement.setAttribute(
        'data-theme',
        mode
      );

      this.document.documentElement.style.colorScheme = mode;

      try {
        localStorage.setItem(
          'front-scrum-platform-theme',
          mode
        );
      } catch {
      }
    });

    this.destroyRef.onDestroy(() => {
      this.notificationService.disconnect();
    });
  }


  private initializeCurrentUser(): void {
  this.auth.loadCurrentUser()
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: user => {
        console.log('Authenticated PostgreSQL user:', user);
      },
      error: error => {
        console.error('Unable to load authenticated user:', error);
      }
    });
}

private loadWorkspaces(userId: number): void {

  this.workspaceLoading.set(true);
  this.workspaceError.set(null);

  this.workspaceService
    .getUserWorkspaces()
    .pipe(
      finalize(() => {
        if (this.currentUserId() === userId) {
          this.workspaceLoading.set(false);
        }
      }),
      takeUntilDestroyed(this.destroyRef)
    )
    .subscribe({

      error: () => {

        if (this.currentUserId() !== userId) {
          return;
        }

        this.workspaceError.set(
          'Unable to load workspaces.'
        );

      }

    });

}

  openCreateWorkspaceDialog(): void {
    const dialogRef = this.dialog.open(CreateWorkspaceDialog, {
      width: '450px',
      maxWidth: '95vw',
      autoFocus: false
    });

    dialogRef.afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(workspace => {
        if (!workspace) {
          return;
        }

        const userId = this.currentUserId();

        if (userId === null) {
          return;
        }

        this.snackBar.open(
          'Espace créé avec succès !',
          'Fermer',
          { duration: 3000 }
        );

        this.loadWorkspaces(userId);

        void this.router.navigate([
          '/workspace',
          workspace.espaceId
        ]);
      });
  }

  private formatRole(role: string): string {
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

  readStoredTheme(): ThemeMode {
    try {
      return localStorage.getItem(
        'front-scrum-platform-theme'
      ) === 'dark'
        ? 'dark'
        : 'light';
    } catch {
      return 'light';
    }
  }

  toggleDrawer(): void {
    if (this.isHandset()) {
      this.mobileDrawerOpen.update(value => !value);
      return;
    }

    this.collapsed.update(value => !value);
  }

  toggleTheme(): void {
    this.theme.update(value =>
      value === 'light' ? 'dark' : 'light'
    );
  }

  updateSearch(value: string): void {
    this.searchQuery.set(value);
  }

  closeDrawerOnMobile(): void {
    if (this.isHandset()) {
      this.mobileDrawerOpen.set(false);
    }
  }

  toggleGroup(groupId: string): void {
    this.expandedGroups.update(groups => ({
      ...groups,
      [groupId]: !groups[groupId]
    }));
  }

  isGroupExpanded(groupId: string): boolean {
    return this.expandedGroups()[groupId] ?? false;
  }

  refreshWorkspaces(): void {
    const userId = this.currentUserId();

    if (userId !== null) {
      this.loadWorkspaces(userId);
    }
  }

refreshNotifications(): void {
  if (this.currentUserId() !== null) {
    this.notificationService.loadNotifications();
  }
}

signOut(): void {
  this.notificationService.disconnect();

  void this.auth.signOut().catch(error => {
    console.error('Logout failed:', error);
  });
}
}
