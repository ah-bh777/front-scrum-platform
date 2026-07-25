import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-sprint-planning-page',
  standalone: true,
  imports: [MatCardModule, MatDividerModule],
  templateUrl: './sprint-planning-page.component.html',
  styleUrl: './sprint-planning-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SprintPlanningPageComponent {
  readonly breadcrumb = 'Ceremonies / Sprint Planning';
  readonly title = 'Sprint Planning';
  readonly description = 'A focused planning page for capacity, scope, and sprint commitment.';
  readonly emptyState = 'This page will later host sprint setup, backlog selection, and planning controls.';
}
