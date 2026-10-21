import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyMeetingPage } from './daily-meeting-page';

describe('DailyMeetingPage', () => {
  let component: DailyMeetingPage;
  let fixture: ComponentFixture<DailyMeetingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DailyMeetingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(DailyMeetingPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
