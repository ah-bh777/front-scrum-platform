import { TestBed } from '@angular/core/testing';

import { WorkspaceMemberService } from './workspace-member.service';

describe('WorkspaceMemberService', () => {
  let service: WorkspaceMemberService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkspaceMemberService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
