import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkspacePlanningPokerPage } from './workspace-planning-poker-page';

describe('WorkspacePlanningPokerPage', () => {
  let component: WorkspacePlanningPokerPage;
  let fixture: ComponentFixture<WorkspacePlanningPokerPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspacePlanningPokerPage],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspacePlanningPokerPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
