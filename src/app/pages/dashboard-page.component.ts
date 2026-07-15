import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [MatCardModule, MatDividerModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent {
  readonly breadcrumb = 'Dashboard';
  readonly title = 'Dashboard';
  readonly description = 'A landing page for the authenticated workspace shell.';
  readonly emptyState = 'This area is ready for dashboard widgets, summaries, or charts.';
}
