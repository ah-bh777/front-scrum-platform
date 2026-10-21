import { TestBed } from '@angular/core/testing';

import { DailyMeetingService } from './daily-meeting-service';

describe('DailyMeetingService', () => {
  let service: DailyMeetingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DailyMeetingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
