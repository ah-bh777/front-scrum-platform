import { Routes } from '@angular/router';

import {
  authGuard,
  guestGuard
} from './auth/auth.guard';

import {
  AppLayoutComponent
} from './layouts/Main-Layout/app-layout.component';

import {
  WorkspaceLayoutComponent
} from './layouts/Work-space/workspace-layout.component';

import {
  WorkspaceSprintLayout
} from './layouts/Work-space/workspace-sprint-layout/workspace-sprint-layout';

import {
  LoginPageComponent
} from './pages/workspace-login-page/login-page.component';


export const routes: Routes = [

  // ==================================================
  // REDIRECT
  // ==================================================

  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard'
  },


  // ==================================================
  // LOGIN
  // ==================================================

  {
    path: 'login',
    component: LoginPageComponent,
    canMatch: [guestGuard],
    title: 'Welcome | Front Scrum Platform'
  },


  // ==================================================
  // GLOBAL DASHBOARD
  // ==================================================

  {
    path: 'dashboard',
    component: AppLayoutComponent,
    canActivate: [authGuard],

    children: [

      // ----------------------------------------------
      // Profile
      // ----------------------------------------------

      {
        path: 'profile',

        loadComponent: () =>
          import(
            './pages/profile-page/profile-page'
          )
            .then(
              m => m.ProfilePage
            ),

        title: 'Profile'
      },


      // ----------------------------------------------
      // Dashboard
      // ----------------------------------------------

      {
        path: '',
        pathMatch: 'full',

        loadComponent: () =>
          import(
            './pages/workspace-dashboard-page/dashboard-page.component'
          )
            .then(
              m => m.DashboardPageComponent
            ),

        title: 'Dashboard'
      },


      // ----------------------------------------------
      // My Workspace
      // ----------------------------------------------

      {
        path: 'my-workspace',

        loadComponent: () =>
          import(
            './pages/workspace-my-work-space-page/my-workspace-page.component'
          )
            .then(
              m => m.MyWorkspacePageComponent
            )
      },


      // ----------------------------------------------
      // Sprint Planning
      // ----------------------------------------------

      {
        path: 'sprint-planning',

        loadComponent: () =>
          import(
            './pages/workspace-sprint-planning-page/sprint-planning-page.component'
          )
            .then(
              m => m.SprintPlanningPageComponent
            )
      },


      // ----------------------------------------------
      // Planning Poker
      // ----------------------------------------------

      {
        path: 'planning-poker',

        loadComponent: () =>
          import(
            './pages/workspace-planning-poker-page/planning-poker-page.component'
          )
            .then(
              m => m.PlanningPokerPageComponent
            )
      },


      // ----------------------------------------------
      // Daily Scrum
      // ----------------------------------------------

      {
        path: 'daily-scrum',

        loadComponent: () =>
          import(
            './pages/workspace-daily-scrum-page/daily-scrum-page.component'
          )
            .then(
              m => m.DailyScrumPageComponent
            )
      },


      // ----------------------------------------------
      // Retrospectives
      // ----------------------------------------------

      {
        path: 'retrospectives',

        loadComponent: () =>
          import(
            './pages/workspace-retrospectives-page/retrospectives-page.component'
          )
            .then(
              m => m.RetrospectivesPageComponent
            )
      },


      // ----------------------------------------------
      // Action Items
      // ----------------------------------------------

      {
        path: 'action-items',

        loadComponent: () =>
          import(
            './pages/workspace-action-items-page/action-items-page.component'
          )
            .then(
              m => m.ActionItemsPageComponent
            )
      },


      // ----------------------------------------------
      // Reports
      // ----------------------------------------------

      {
        path: 'reports',

        loadComponent: () =>
          import(
            './pages/workspace-reports-page/reports-page.component'
          )
            .then(
              m => m.ReportsPageComponent
            )
      },


      // ----------------------------------------------
      // Settings
      // ----------------------------------------------

      {
        path: 'settings',

        loadComponent: () =>
          import(
            './pages/workspace-settings-page/settings-page.component'
          )
            .then(
              m => m.SettingsPageComponent
            )
      }

    ]
  },


  // ==================================================
  // WORKSPACE MODULE
  // ==================================================

  {
    path: 'workspace/:espaceId',
    component: AppLayoutComponent,
    canActivate: [authGuard],

    children: [

      {
        path: '',
        component: WorkspaceLayoutComponent,

        children: [

          // --------------------------------------------
          // Workspace default
          // --------------------------------------------

          {
            path: '',
            pathMatch: 'full',
            redirectTo: 'dashboard'
          },


          // --------------------------------------------
          // Workspace Dashboard
          // --------------------------------------------

          {
            path: 'dashboard',

            loadComponent: () =>
              import(
                './pages/workspace-components/workspace-dashboard-page/workspace-dashboard-page.component'
              )
                .then(
                  m => m.WorkspaceDashboardPageComponent
                )
          },


          // --------------------------------------------
          // Workspace Members
          // --------------------------------------------

          {
            path: 'members',

            loadComponent: () =>
              import(
                './pages/workspace-components/workspace-members-page/workspace-members-page.component'
              )
                .then(
                  m => m.WorkspaceMembersPageComponent
                )
          },


          // --------------------------------------------
          // Workspace Backlog
          // --------------------------------------------

          {
            path: 'backlog',

            loadComponent: () =>
              import(
                './pages/workspace-components/workspace-backlog-page/workspace-backlog-page.component'
              )
                .then(
                  m => m.WorkspaceBacklogPageComponent
                )
          },


          // --------------------------------------------
          // Workspace Sprints
          // --------------------------------------------

          {
            path: 'sprints',

            loadComponent: () =>
              import(
                './pages/workspace-components/workspace-sprints-page/workspace-sprints-page.component'
              )
                .then(
                  m => m.WorkspaceSprintsPageComponent
                )
          }

        ]
      }

    ]
  },


  // ==================================================
  // SPRINT MODULE
  // ==================================================

  {
    path: 'workspace/:espaceId/sprints/:sprintId',
    component: AppLayoutComponent,
    canActivate: [authGuard],

    children: [

      // ==================================================
      // NORMAL SPRINT PAGES
      // These pages use WorkspaceSprintLayout
      // ==================================================

      {
        path: '',
        component: WorkspaceSprintLayout,

        children: [

          // --------------------------------------------
          // Sprint default
          // --------------------------------------------

          {
            path: '',
            pathMatch: 'full',
            redirectTo: 'dashboard'
          },


          // --------------------------------------------
          // Sprint Dashboard
          // --------------------------------------------

          {
            path: 'dashboard',

            loadComponent: () =>
              import(
                './pages/workspace-components/sprint-detailed-pages/workspace-sprint-dashboard-page/workspace-sprint-dashboard-page'
              )
                .then(
                  m => m.WorkspaceSprintDashboardPage
                )
          },


          // --------------------------------------------
          // Planning Poker
          // --------------------------------------------

          {
            path: 'planning-poker',

            loadComponent: () =>
              import(
                './pages/workspace-components/sprint-detailed-pages/workspace-planning-poker-page/workspace-planning-poker-page'
              )
                .then(
                  m => m.WorkspacePlanningPokerPage
                )
          },


          // --------------------------------------------
          // Daily
          // --------------------------------------------

          {
            path: 'daily',

            loadComponent: () =>
              import(
                './pages/workspace-components/sprint-detailed-pages/workspace-daily-page/workspace-daily-page'
              )
                .then(
                  m => m.WorkspaceDailyPage
                )
          },


          // --------------------------------------------
          // Retrospectives
          // --------------------------------------------

          {
            path: 'retrospectives',

            loadComponent: () =>
              import(
                './pages/workspace-components/sprint-detailed-pages/workspace-retrospectives-page/workspace-retrospectives-page'
              )
                .then(
                  m => m.WorkspaceRetrospectivesPage
                )
          },


          // --------------------------------------------
          // Action Items
          // --------------------------------------------

          {
            path: 'action-items',

            loadComponent: () =>
              import(
                './pages/workspace-components/sprint-detailed-pages/workspace-action-items-page/workspace-action-items-page'
              )
                .then(
                  m => m.WorkspaceActionItemsPage
                )
          }

        ]
      }

    ]
  },


  // ==================================================
  // DAILY MEETING MODE
  // ==================================================
  //
  // IMPORTANT:
  // This route is OUTSIDE AppLayoutComponent
  // and OUTSIDE WorkspaceSprintLayout.
  //
  // Therefore the Daily Meeting gets a completely
  // full-screen page.
  //
  // URL:
  //
  // /workspace/:espaceId/sprints/:sprintId/
  // daily/meeting/:sessionId
  //
  // Example:
  //
  // /workspace/1/sprints/1/daily/meeting/5
  //
  // ==================================================

  {
    path: 'workspace/:espaceId/sprints/:sprintId/daily/meeting/:sessionId',

    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/workspace-components/sprint-detailed-pages/daily-meeting-page/daily-meeting-page'
      )
        .then(
          m => m.DailyMeetingPage
        )
  },


  // ==================================================
  // 404
  // ==================================================

  {
    path: '**',
    redirectTo: 'dashboard'
  }

];