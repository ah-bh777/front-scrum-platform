import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkspaceSprintDashboardPage } from './workspace-sprint-dashboard-page';

describe('WorkspaceSprintDashboardPage', () => {
  let component: WorkspaceSprintDashboardPage;
  let fixture: ComponentFixture<WorkspaceSprintDashboardPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspaceSprintDashboardPage],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspaceSprintDashboardPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
