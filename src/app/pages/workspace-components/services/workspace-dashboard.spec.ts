import { TestBed } from '@angular/core/testing';

import { WorkspaceDashboard } from './workspace-dashboard';

describe('WorkspaceDashboard', () => {
  let service: WorkspaceDashboard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkspaceDashboard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
