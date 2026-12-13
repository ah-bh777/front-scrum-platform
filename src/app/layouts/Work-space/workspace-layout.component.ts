
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject
} from '@angular/core';

import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

import {
  ActivatedRoute,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { toSignal } from '@angular/core/rxjs-interop';

import { WorkspaceService } from '../../workspaces/workspace.service';

@Component({
  selector: 'app-workspace-page',
  standalone: true,
  imports: [
    MatCardModule,
    MatIconModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ],
  templateUrl: './workspace-layout.component.html',
  styleUrl: './workspace-layout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceLayoutComponent {

  private readonly route = inject(ActivatedRoute);

  private readonly workspaceRoute =
    this.route.parent ?? this.route;

  private readonly routeParams = toSignal(
    this.workspaceRoute.paramMap,
    {
      initialValue: this.workspaceRoute.snapshot.paramMap
    }
  );

  readonly workspaceService = inject(WorkspaceService);

  readonly workspaceId = computed(() =>
    Number(this.routeParams().get('espaceId'))
  );

  readonly currentWorkspace = computed(() => {
    const workspace = this.workspaceService.workspace();

    if (!workspace || workspace.espaceId !== this.workspaceId()) {
      return null;
    }

    return workspace;
  });

  readonly title = computed(() =>
    this.currentWorkspace()?.nom ?? 'Workspace'
  );

  readonly description = computed(() =>
    this.currentWorkspace()?.nomEquipe ?? ''
  );

  constructor() {
    effect(() => {
      const espaceId = this.workspaceId();

      if (!Number.isInteger(espaceId) || espaceId <= 0) {
        return;
      }

      this.workspaceService.loadWorkspace(espaceId);
    });
  }
}
