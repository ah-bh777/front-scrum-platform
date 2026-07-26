import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkspaceRetrospectivesPage } from './workspace-retrospectives-page';

describe('WorkspaceRetrospectivesPage', () => {
  let component: WorkspaceRetrospectivesPage;
  let fixture: ComponentFixture<WorkspaceRetrospectivesPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspaceRetrospectivesPage],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspaceRetrospectivesPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
