import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkspaceSprintLayout } from './workspace-sprint-layout';

describe('WorkspaceSprintLayout', () => {
  let component: WorkspaceSprintLayout;
  let fixture: ComponentFixture<WorkspaceSprintLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspaceSprintLayout],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspaceSprintLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
