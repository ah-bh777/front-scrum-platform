import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-planning-poker-page',
  standalone: true,
  imports: [MatCardModule, MatDividerModule],
  templateUrl: './planning-poker-page.component.html',
  styleUrl: './planning-poker-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PlanningPokerPageComponent {
  readonly breadcrumb = 'Ceremonies / Planning Poker';
  readonly title = 'Planning Poker';
  readonly description = 'A lightweight estimation page for collaborative story sizing.';
  readonly emptyState = 'Add voting cards, consensus history, or estimation summaries here.';
}
