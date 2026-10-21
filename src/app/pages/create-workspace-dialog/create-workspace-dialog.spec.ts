import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateWorkspaceDialog } from './create-workspace-dialog';

describe('CreateWorkspaceDialog', () => {
  let component: CreateWorkspaceDialog;
  let fixture: ComponentFixture<CreateWorkspaceDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateWorkspaceDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateWorkspaceDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
