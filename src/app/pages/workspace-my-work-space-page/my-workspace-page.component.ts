import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-my-workspace-page',
  standalone: true,
  imports: [MatCardModule, MatDividerModule],
  templateUrl: './my-workspace-page.component.html',
  styleUrl: './my-workspace-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MyWorkspacePageComponent {
  readonly breadcrumb = 'Workspace / My Workspace';
  readonly title = 'My Workspace';
  readonly description = 'A personal workspace view for the currently authenticated user.';
  readonly emptyState = 'Add team context, pinned items, or shortcuts here.';
}
