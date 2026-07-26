import { Component, inject } from '@angular/core';

import { SprintService } from '../../services/SprintService';

@Component({
  selector: 'app-workspace-sprint-dashboard-page',
  standalone: true,
  templateUrl: './workspace-sprint-dashboard-page.html',
  styleUrl: './workspace-sprint-dashboard-page.css'
})
export class WorkspaceSprintDashboardPage {

  readonly sprintService = inject(SprintService);

}