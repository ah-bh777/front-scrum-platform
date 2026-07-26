    import { Injectable } from '@angular/core';
    import { HttpClient } from '@angular/common/http';
    import { Observable } from 'rxjs';

    import { SprintDetails } from '../models/sprint/sprint-details.model';

    @Injectable({
    providedIn: 'root'
    })
    export class SprintService {

    private readonly API =
        'http://localhost:8080/api/sprints';

    constructor(
        private http: HttpClient
    ) {}

    getSprintDetails(
        sprintId: number
    ): Observable<SprintDetails> {

        return this.http.get<SprintDetails>(
        `${this.API}/${sprintId}/details`
        );
    }
    }