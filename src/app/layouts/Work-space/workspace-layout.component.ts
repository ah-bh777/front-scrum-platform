import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-workspace-page',
  standalone: true,
  imports: [MatCardModule, MatDividerModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './workspace-layout.component.html',
  styleUrl: './workspace-layout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceLayoutComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly workspaceRoute = this.route.parent ?? this.route;
  private readonly routeParams = toSignal(this.workspaceRoute.paramMap, {
    initialValue: this.workspaceRoute.snapshot.paramMap
  });

  readonly workspaceId = computed(() => this.routeParams()?.get('espaceId') ?? '');
  readonly breadcrumb = computed(() => `Workspace / ${this.workspaceId() || 'Workspace'}`);
  readonly title = computed(() => `Workspace ${this.workspaceId() || ''}`.trim());
  readonly description =
    'A workspace landing page that can later be expanded with workspace-specific details.';
  readonly emptyState = 'Add workspace overview, members, and shortcuts here.';
}
