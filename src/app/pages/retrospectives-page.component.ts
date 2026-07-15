import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-retrospectives-page',
  standalone: true,
  imports: [MatCardModule, MatDividerModule],
  templateUrl: './retrospectives-page.component.html',
  styleUrl: './retrospectives-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RetrospectivesPageComponent {
  readonly breadcrumb = 'Ceremonies / Retrospectives';
  readonly title = 'Retrospectives';
  readonly description = 'A clean retrospective workspace for insights, actions, and follow-ups.';
  readonly emptyState = 'Use this page for themes, action items, and retrospective notes.';
}
