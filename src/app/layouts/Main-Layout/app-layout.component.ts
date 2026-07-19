import {
  ChangeDetectionStrategy,
  DestroyRef,
  Component,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTooltipModule } from '@angular/material/tooltip';

import { AuthService } from '../../auth/auth.service';
import { Workspace } from '../../workspaces/workspace.model';
import { WorkspaceService } from '../../workspaces/workspace.service';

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
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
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
  private readonly workspaceService = inject(WorkspaceService);

  readonly workspaceName = 'Front Scrum Platform';
  readonly userName = 'Avery Parker';
  readonly userRole = 'Product Owner';
  readonly notificationCount = 8;
  private readonly currentUserId = 1;

  readonly searchQuery = signal('');
  readonly collapsed = signal(false);
  readonly mobileDrawerOpen = signal(false);
  readonly theme = signal<ThemeMode>(this.readStoredTheme());
  readonly workspaces = signal<Workspace[]>([]);
  readonly workspaceLoading = signal(true);
  readonly workspaceError = signal<string | null>(null);
  readonly expandedGroups = signal<Record<string, boolean>>({
    workspace: true,
    ceremonies: false,
    reports: false,
    settings: false
  });

  readonly workspaceNavItems = computed<readonly NavChild[]>(() =>
    this.workspaces().map((workspace) => ({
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
  readonly drawerMode = computed(() => (this.isHandset() ? 'over' : 'side'));
  readonly drawerOpened = computed(() => (this.isHandset() ? this.mobileDrawerOpen() : true));
  readonly compactNavigation = computed(() => this.collapsed() && !this.isHandset());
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
    
  console.log('AppLayoutComponent created');

    this.loadWorkspaces();

    this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.Tablet])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((state) => {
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
      this.document.documentElement.setAttribute('data-theme', mode);
      this.document.documentElement.style.colorScheme = mode;
      try {
        localStorage.setItem('front-scrum-platform-theme', mode);
      } catch {
        // Storage can be unavailable in restricted browser contexts.
      }
    });
  }

  private loadWorkspaces(): void {
    this.workspaceLoading.set(true);
    this.workspaceError.set(null);

    this.workspaceService
      .getUserWorkspaces(this.currentUserId)
      .pipe(finalize(() => this.workspaceLoading.set(false)), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (workspaces) => {
          this.workspaces.set(workspaces);
        },
        error: () => {
          this.workspaces.set([]);
          this.workspaceError.set('Unable to load workspaces.');
        }
      });
  }



  readStoredTheme(): ThemeMode {
    try {
      return localStorage.getItem('front-scrum-platform-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  toggleDrawer(): void {
    if (this.isHandset()) {
      this.mobileDrawerOpen.update((v) => !v);
      return;
    }

    this.collapsed.update((v) => !v);
  }

  toggleTheme(): void {
    this.theme.update((v) => (v === 'light' ? 'dark' : 'light'));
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
    this.expandedGroups.update((groups) => ({
      ...groups,
      [groupId]: !groups[groupId]
    }));
  }

  isGroupExpanded(groupId: string): boolean {
    return this.expandedGroups()[groupId] ?? false;
  }

  signOut(): void {
    this.auth.signOut();
    void this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
