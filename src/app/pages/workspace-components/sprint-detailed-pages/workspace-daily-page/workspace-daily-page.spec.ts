import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkspaceDailyPage } from './workspace-daily-page';

describe('WorkspaceDailyPage', () => {
  let component: WorkspaceDailyPage;
  let fixture: ComponentFixture<WorkspaceDailyPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspaceDailyPage],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspaceDailyPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
