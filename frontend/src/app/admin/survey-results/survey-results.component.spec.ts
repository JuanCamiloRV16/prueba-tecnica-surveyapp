import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { SurveyResultsComponent } from './survey-results.component';
import { SurveyService } from '../../core/survey.service';
import { WebSocketService } from '../../core/websocket.service';
import { of, EMPTY } from 'rxjs';

describe('SurveyResultsComponent', () => {
  let component: SurveyResultsComponent;
  let fixture: ComponentFixture<SurveyResultsComponent>;
  let wsService: WebSocketService;

  const mockResults = {
    surveyId: 1,
    title: 'Test Survey',
    totalResponses: 10,
    questions: [
      {
        questionId: 1,
        text: 'MC Question',
        type: 'MULTIPLE_CHOICE',
        totalAnswers: 10,
        data: {
          options: [
            { id: 1, text: 'Option A', count: 6 },
            { id: 2, text: 'Option B', count: 4 },
          ],
        },
      },
      {
        questionId: 2,
        text: 'Yes/No Question',
        type: 'YES_NO',
        totalAnswers: 10,
        data: { yes: 7, no: 3 },
      },
      {
        questionId: 3,
        text: 'Scale Question',
        type: 'SCALE',
        totalAnswers: 10,
        data: {
          average: 7.5,
          distribution: { 1: 0, 2: 0, 3: 1, 4: 1, 5: 1, 6: 1, 7: 2, 8: 2, 9: 1, 10: 1 },
        },
      },
      {
        questionId: 4,
        text: 'Free text',
        type: 'FREE_TEXT',
        totalAnswers: 3,
        data: {
          responses: [
            { text: 'Response 1' },
            { text: 'Response 2' },
          ],
        },
      },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyResultsComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideCharts(withDefaultRegisterables()),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => '1' } } },
        },
      ],
    }).compileComponents();

    const surveyService = TestBed.inject(SurveyService);
    vi.spyOn(surveyService, 'getResults').mockReturnValue(of(mockResults as any));

    wsService = TestBed.inject(WebSocketService);
    vi.spyOn(wsService, 'joinSurvey').mockImplementation(() => {});
    vi.spyOn(wsService, 'leaveSurvey').mockImplementation(() => {});
    vi.spyOn(wsService, 'disconnect').mockImplementation(() => {});
    vi.spyOn(wsService, 'onNewResponse').mockReturnValue(EMPTY);

    fixture = TestBed.createComponent(SurveyResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load results on init', () => {
    expect(component.results).toBeTruthy();
    expect(component.results!.totalResponses).toBe(10);
    expect(component.results!.questions).toHaveLength(4);
  });

  it('should build chart configs for MC, YES_NO, and SCALE questions', () => {
    expect(component.chartConfigs.size).toBe(3); // MC, YES_NO, SCALE (not FREE_TEXT)
  });

  it('should join WebSocket room for surveyId', () => {
    expect(wsService.joinSurvey).toHaveBeenCalledWith(1);
  });

  it('should render result cards', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('.result-card');
    expect(cards.length).toBe(4);
  });
});
