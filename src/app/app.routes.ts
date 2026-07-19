import { Routes } from '@angular/router';

import { authGuard, guestGuard } from './auth/auth.guard';
import { AppLayoutComponent } from './layouts/Main-Layout/app-layout.component';
import { LoginPageComponent } from './pages/login-page.component';
import { WorkspaceLayoutComponent } from './layouts/Work-space/workspace-layout.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard'
  },
  {
    path: 'login',
    component: LoginPageComponent,
    canMatch: [guestGuard],
    title: 'Welcome | Front Scrum Platform'
  },
  {
    path: 'dashboard',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./pages/dashboard-page.component').then((m) => m.DashboardPageComponent),
        title: 'Dashboard | Front Scrum Platform'
      },
      {
        path: 'my-workspace',
        loadComponent: () =>
          import('./pages/my-workspace-page.component').then((m) => m.MyWorkspacePageComponent),
        title: 'My Workspace | Front Scrum Platform'
      },
      {
        path: 'sprint-planning',
        loadComponent: () =>
          import('./pages/sprint-planning-page.component').then((m) => m.SprintPlanningPageComponent),
        title: 'Sprint Planning | Front Scrum Platform'
      },
      {
        path: 'planning-poker',
        loadComponent: () =>
          import('./pages/planning-poker-page.component').then((m) => m.PlanningPokerPageComponent),
        title: 'Planning Poker | Front Scrum Platform'
      },
      {
        path: 'daily-scrum',
        loadComponent: () =>
          import('./pages/daily-scrum-page.component').then((m) => m.DailyScrumPageComponent),
        title: 'Daily Scrum | Front Scrum Platform'
      },
      {
        path: 'retrospectives',
        loadComponent: () =>
          import('./pages/retrospectives-page.component').then((m) => m.RetrospectivesPageComponent),
        title: 'Retrospectives | Front Scrum Platform'
      },
      {
        path: 'action-items',
        loadComponent: () =>
          import('./pages/action-items-page.component').then((m) => m.ActionItemsPageComponent),
        title: 'Action Items | Front Scrum Platform'
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./pages/reports-page.component').then((m) => m.ReportsPageComponent),
        title: 'Reports | Front Scrum Platform'
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/settings-page.component').then((m) => m.SettingsPageComponent),
        title: 'Settings | Front Scrum Platform'
      }
    ]
  },
{
  path: 'workspace/:espaceId',
  component: AppLayoutComponent,
  canActivate: [authGuard],
  children: [
    {
      path: '',
      component: WorkspaceLayoutComponent,
      children: [
        {
          path: '',
          pathMatch: 'full',
          redirectTo: 'dashboard'
        },
        {
          path: 'dashboard',
          loadComponent: () =>
            import('./pages/workspace-components/workspace-dashboard-page/workspace-dashboard-page.component')
              .then(m => m.WorkspaceDashboardPageComponent)
        },
        {
          path: 'sprints',
          loadComponent: () =>
            import('./pages/workspace-components/workspace-sprints-page/workspace-sprints-page.component')
              .then(m => m.WorkspaceSprintsPageComponent)
        },
        {
          path: 'sprint-backlog',
          loadComponent: () =>
            import('./pages/workspace-components/workspace-sprint-backlog-page/workspace-sprint-backlog-page.component')
              .then(m => m.WorkspaceSprintBacklogPageComponent)
        },
        {
          path: 'kanban',
          loadComponent: () =>
            import('./pages/workspace-components/workspace-kaban-page/workspace-kaban-page.component')
              .then(m => m.WorkspaceSprintsPageComponent)
        }
      ]
    }
  ]
},
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
