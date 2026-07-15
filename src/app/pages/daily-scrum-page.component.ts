import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-daily-scrum-page',
  standalone: true,
  imports: [MatCardModule, MatDividerModule],
  templateUrl: './daily-scrum-page.component.html',
  styleUrl: './daily-scrum-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DailyScrumPageComponent {
  readonly breadcrumb = 'Ceremonies / Daily Scrum';
  readonly title = 'Daily Scrum';
  readonly description = 'A concise view for blockers, ownership, and the next standup.';
  readonly emptyState = 'This page can later show standup notes, blockers, and daily updates.';
}
