import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [MatCardModule, MatDividerModule],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SettingsPageComponent {
  readonly breadcrumb = 'Settings';
  readonly title = 'Settings';
  readonly description = 'A configuration surface for workspace, user, and platform preferences.';
  readonly emptyState = 'This page can later contain permissions, preferences, and profile settings.';
}
