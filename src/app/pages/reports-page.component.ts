import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [MatCardModule, MatDividerModule],
  templateUrl: './reports-page.component.html',
  styleUrl: './reports-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReportsPageComponent {
  readonly breadcrumb = 'Reports';
  readonly title = 'Reports';
  readonly description = 'A reporting surface for delivery, throughput, and team health.';
  readonly emptyState = 'This page can later host charts, exports, and report filters.';
}
