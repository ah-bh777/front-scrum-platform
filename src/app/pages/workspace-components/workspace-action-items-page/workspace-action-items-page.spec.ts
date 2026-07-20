import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkspaceActionItemsPage } from './workspace-action-items-page';

describe('WorkspaceActionItemsPage', () => {
  let component: WorkspaceActionItemsPage;
  let fixture: ComponentFixture<WorkspaceActionItemsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspaceActionItemsPage],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspaceActionItemsPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
