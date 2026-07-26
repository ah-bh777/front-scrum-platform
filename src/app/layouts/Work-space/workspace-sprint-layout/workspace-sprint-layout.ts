import {
  Component,
  effect,
  inject
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { DatePipe } from '@angular/common';

import { toSignal } from '@angular/core/rxjs-interop';

import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';

import { SprintService } from '../../../pages/workspace-components/services/SprintService';

@Component({
  selector: 'app-workspace-sprint-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    DatePipe,
    MatCardModule,
    MatDividerModule
  ],
  templateUrl: './workspace-sprint-layout.html',
  styleUrl: './workspace-sprint-layout.css'
})
export class WorkspaceSprintLayout {

  private readonly route = inject(ActivatedRoute);

  readonly sprintService = inject(SprintService);

  /**
   * Route parameters as Signals
   */
  private readonly params = toSignal(
    this.route.paramMap,
    {
      initialValue: this.route.snapshot.paramMap
    }
  );

  /**
   * Current Sprint Id
   */
  readonly sprintId = () =>
    Number(this.params().get('sprintId'));

  constructor() {

    effect(() => {

      const id = this.sprintId();

      if (!id) {
        return;
      }

      this.sprintService.loadSprint(id);

    });

  }

}