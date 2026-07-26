import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { Component, OnInit } from '@angular/core';

import { SprintService } from '../../../pages/workspace-components/services/SprintService';
import { SprintDetails } from '../../../pages/workspace-components/models/sprint/sprint-details.model';

import { JsonPipe } from '@angular/common';

import { signal } from '@angular/core';


@Component({
  selector: 'app-workspace-sprint-layout',
  standalone: true,
  imports: [RouterOutlet , JsonPipe],
  templateUrl: './workspace-sprint-layout.html',
  styleUrl: './workspace-sprint-layout.css'
})
export class WorkspaceSprintLayout implements OnInit {


  loading = signal(true);

  sprint = signal<SprintDetails | null>(null);

  constructor(
    private route: ActivatedRoute,
    private sprintService: SprintService
  ) {}

  ngOnInit(): void {

    const sprintId = Number(
      this.route.snapshot.paramMap.get('sprintId')
    );

    this.sprintService
      .getSprintDetails(sprintId)
      .subscribe({

        next: sprint => {

          this.sprint.set(sprint);

          this.loading.set(false);

          console.log(sprint);



        console.log('loading:', this.loading);

        console.log('sprint:', this.sprint);

        },

        error: err => {

          console.error(err);

          
          this.loading.set(false);

        }

      });

  }

}