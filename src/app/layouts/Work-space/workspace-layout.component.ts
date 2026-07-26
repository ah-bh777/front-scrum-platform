import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { toSignal } from '@angular/core/rxjs-interop';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

import { WorkspaceService } from '../../workspaces/workspace.service';

@Component({
  selector: 'app-workspace-page',
  standalone: true,
  imports: [
    MatCardModule,
    MatDividerModule,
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

  readonly workspaceService =
    inject(WorkspaceService);

  /**
   * Current workspace id
   */
  readonly workspaceId = computed(() =>
    Number(this.routeParams().get('espaceId'))
  );

  

  /**
   * Page title
   */
  readonly title = computed(() =>
    this.workspaceService.workspace()?.nom ?? 'Workspace'
  );

  /**
   * Team name
   */
  readonly description = computed(() =>
    this.workspaceService.workspace()?.nomEquipe ?? ''
  );

  /**
   * Automatically loads the workspace
   * whenever the URL changes.
   */
  constructor() {

    effect(() => {

      const espaceId = this.workspaceId();

      if (!espaceId) {
        return;
      }

      this.workspaceService.loadWorkspace(espaceId);

    });

  }

}