import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SprintLifecycleDialog } from './sprint-lifecycle-dialog';

describe('SprintLifecycleDialog', () => {
  let component: SprintLifecycleDialog;
  let fixture: ComponentFixture<SprintLifecycleDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SprintLifecycleDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(SprintLifecycleDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
