import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-action-items-page',
  standalone: true,
  imports: [MatCardModule, MatDividerModule],
  templateUrl: './action-items-page.component.html',
  styleUrl: './action-items-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ActionItemsPageComponent {
  readonly breadcrumb = 'Ceremonies / Action Items';
  readonly title = 'Action Items';
  readonly description = 'A place to track follow-ups, owners, and delivery commitments.';
  readonly emptyState = 'This space can later hold action item lists and completion status.';
}
