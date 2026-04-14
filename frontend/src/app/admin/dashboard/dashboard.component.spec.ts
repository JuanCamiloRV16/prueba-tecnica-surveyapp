import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { DashboardComponent } from './dashboard.component';
import { SurveyService } from '../../core/survey.service';
import { of } from 'rxjs';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let surveyService: SurveyService;

  const mockSurveys = [
    {
      id: 1,
      title: 'Test Survey',
      description: 'Description',
      slug: 'test-survey',
      isActive: true,
      questions: [{ id: 1 }],
      createdAt: '2026-04-13T00:00:00Z',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    surveyService = TestBed.inject(SurveyService);
    vi.spyOn(surveyService, 'getAll').mockReturnValue(of(mockSurveys as any));

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load surveys on init', () => {
    expect(component.surveys).toEqual(mockSurveys);
    expect(component.loading).toBe(false);
  });

  it('should render survey cards', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('.survey-card');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('Test Survey');
  });

  it('should toggle survey active state', () => {
    vi.spyOn(surveyService, 'toggleActive').mockReturnValue(
      of({ ...mockSurveys[0], isActive: false } as any)
    );

    component.toggleActive(component.surveys[0]);
    expect(component.surveys[0].isActive).toBe(false);
  });

  it('should delete a survey after confirmation', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.spyOn(surveyService, 'delete').mockReturnValue(of(undefined));

    component.deleteSurvey(component.surveys[0]);
    expect(component.surveys.length).toBe(0);
  });

  it('should NOT delete a survey if cancelled', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    component.deleteSurvey(component.surveys[0]);
    expect(component.surveys.length).toBe(1);
  });
});
