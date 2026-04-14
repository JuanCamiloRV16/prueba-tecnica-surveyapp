import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SurveyRespondComponent } from './survey-respond.component';
import { SurveyService } from '../../core/survey.service';
import { of, throwError } from 'rxjs';

describe('SurveyRespondComponent', () => {
  let component: SurveyRespondComponent;
  let fixture: ComponentFixture<SurveyRespondComponent>;
  let surveyService: SurveyService;

  const mockSurvey = {
    id: 1,
    title: 'Test Survey',
    description: 'A test survey',
    slug: 'test-survey',
    isActive: true,
    questions: [
      {
        id: 1,
        text: 'Multiple choice?',
        type: 'MULTIPLE_CHOICE',
        required: true,
        order: 0,
        options: [
          { id: 1, text: 'A', order: 0 },
          { id: 2, text: 'B', order: 1 },
        ],
      },
      {
        id: 2,
        text: 'Free text?',
        type: 'FREE_TEXT',
        required: false,
        order: 1,
        options: [],
      },
      {
        id: 3,
        text: 'Scale?',
        type: 'SCALE',
        required: false,
        order: 2,
        options: [],
      },
      {
        id: 4,
        text: 'Yes or No?',
        type: 'YES_NO',
        required: false,
        order: 3,
        options: [],
      },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyRespondComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'test-survey' } } },
        },
      ],
    }).compileComponents();

    surveyService = TestBed.inject(SurveyService);
    vi.spyOn(surveyService, 'getBySlug').mockReturnValue(of(mockSurvey as any));

    fixture = TestBed.createComponent(SurveyRespondComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load survey by slug', () => {
    expect(component.survey).toBeTruthy();
    expect(component.survey!.title).toBe('Test Survey');
    expect(component.loading).toBe(false);
  });

  it('should build form with answers for each question', () => {
    expect(component.answers.length).toBe(4);
  });

  it('should show notFound if survey not found', async () => {
    vi.spyOn(surveyService, 'getBySlug').mockReturnValue(
      throwError(() => new Error('Not found'))
    );
    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [SurveyRespondComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'invalid-slug' } } },
        },
      ],
    }).compileComponents();

    const newSurveyService = TestBed.inject(SurveyService);
    vi.spyOn(newSurveyService, 'getBySlug').mockReturnValue(
      throwError(() => new Error('Not found'))
    );

    const newFixture = TestBed.createComponent(SurveyRespondComponent);
    newFixture.detectChanges();

    expect(newFixture.componentInstance.notFound).toBe(true);
  });

  it('should validate required questions on submit', () => {
    // The first question is required but has no answer
    component.onSubmit();
    expect(component.error).toContain('obligatoria');
  });

  it('should render all question types', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const questionCards = compiled.querySelectorAll('.question-card');
    expect(questionCards.length).toBe(4);

    // MC has radio buttons
    expect(compiled.querySelectorAll('.options-list').length).toBe(1);
    // Free text has textarea
    expect(compiled.querySelectorAll('textarea').length).toBe(1);
    // Scale has scale-options
    expect(compiled.querySelectorAll('.scale-options').length).toBe(1);
    // Yes/No has yesno-input
    expect(compiled.querySelectorAll('.yesno-input').length).toBe(1);
  });
});
