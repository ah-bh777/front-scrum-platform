import { inject } from '@angular/core';

import {
  CanActivateFn,
  Router
} from '@angular/router';

import {
  catchError,
  map,
  of,
  switchMap
} from 'rxjs';

import { MatSnackBar } from '@angular/material/snack-bar';

import { WorkspaceService } from '../workspaces/workspace.service';

export const sprintAccessGuard: CanActivateFn = (route) => {

  const router = inject(Router);
  const workspaceService = inject(WorkspaceService);
  const snackBar = inject(MatSnackBar);

  const espaceId = Number(route.paramMap.get('espaceId'));
  const sprintId = Number(route.paramMap.get('sprintId'));

  if (
    !Number.isSafeInteger(espaceId) ||
    !Number.isSafeInteger(sprintId) ||
    espaceId <= 0 ||
    sprintId <= 0
  ) {
    return router.createUrlTree(['/dashboard']);
  }

  const sprintListUrl = router.createUrlTree([
    '/workspace',
    espaceId,
    'sprints'
  ]);

  return workspaceService.getUserWorkspaces().pipe(

    switchMap(workspaces => {

      const membership = workspaces.find(
        workspace => workspace.espaceId === espaceId
      );

      if (!membership) {

        snackBar.open(
          "Vous n'avez pas accès à cet espace de travail.",
          'Fermer',
          { duration: 4000 }
        );

        return of(
          router.createUrlTree(['/dashboard'])
        );

      }

      return workspaceService
        .getWorkspaceDashboard(espaceId)
        .pipe(

          map(workspace => {

            const sprint = workspace.sprints.find(
              sprint => sprint.sprintId === sprintId
            );

            if (!sprint) {

              snackBar.open(
                "Ce Sprint n'est pas disponible dans cet espace.",
                'Fermer',
                { duration: 4000 }
              );

              return sprintListUrl;

            }

            if (
              sprint.statut === 'PLANIFIE' &&
              membership.role !== 'SCRUM_MASTER'
            ) {

              snackBar.open(
                'Seul le Scrum Master peut accéder à un Sprint planifié.',
                'Fermer',
                { duration: 4000 }
              );

              return sprintListUrl;

            }

            return true;

          })

        );

    }),

    catchError(error => {

      if (error.status === 403) {

        snackBar.open(
          "Vous n'êtes pas autorisé à accéder à cette ressource.",
          'Fermer',
          { duration: 4000 }
        );

      } else {

        snackBar.open(
          "Impossible de vérifier l'accès au Sprint.",
          'Fermer',
          { duration: 4000 }
        );

      }

      return of(
        router.createUrlTree(['/dashboard'])
      );

    })

  );

};