import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SurveyFormComponent } from './survey-form.component';
import { SurveyService } from '../../core/survey.service';
import { of } from 'rxjs';

describe('SurveyFormComponent', () => {
  let component: SurveyFormComponent;
  let fixture: ComponentFixture<SurveyFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyFormComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => null } } },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.isEditMode).toBe(false);
  });

  it('should initialize with empty form', () => {
    expect(component.form.value.title).toBe('');
    expect(component.questions.length).toBe(0);
  });

  it('should add a question', () => {
    component.addQuestion();
    expect(component.questions.length).toBe(1);
    expect(component.questions.at(0).get('type')!.value).toBe('MULTIPLE_CHOICE');
  });

  it('should add a question with 2 default options for MULTIPLE_CHOICE', () => {
    component.addQuestion();
    const options = component.getOptions(0);
    expect(options.length).toBe(2);
  });

  it('should remove a question', () => {
    component.addQuestion();
    component.addQuestion();
    expect(component.questions.length).toBe(2);

    component.removeQuestion(0);
    expect(component.questions.length).toBe(1);
  });

  it('should add an option to a question', () => {
    component.addQuestion();
    component.addOption(0);
    expect(component.getOptions(0).length).toBe(3);
  });

  it('should remove an option from a question', () => {
    component.addQuestion();
    component.addOption(0);
    component.removeOption(0, 2);
    expect(component.getOptions(0).length).toBe(2);
  });

  it('should load in edit mode', async () => {
    const editActivatedRoute = {
      snapshot: { paramMap: { get: (key: string) => '1' } },
    };

    const surveyService = TestBed.inject(SurveyService);
    vi.spyOn(surveyService, 'getOne').mockReturnValue(
      of({
        id: 1,
        title: 'Edit Survey',
        description: 'Desc',
        questions: [
          {
            id: 1,
            text: 'Q1',
            type: 'MULTIPLE_CHOICE',
            order: 0,
            required: true,
            options: [{ text: 'A' }, { text: 'B' }],
          },
        ],
      } as any)
    );

    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [SurveyFormComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: editActivatedRoute },
      ],
    }).compileComponents();

    const editFixture = TestBed.createComponent(SurveyFormComponent);
    const editComponent = editFixture.componentInstance;
    editFixture.detectChanges();

    expect(editComponent.isEditMode).toBe(true);
    expect(editComponent.surveyId).toBe(1);
  });
});
