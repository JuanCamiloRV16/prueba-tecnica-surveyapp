import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SurveyService } from './survey.service';

describe('SurveyService', () => {
  let service: SurveyService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SurveyService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(SurveyService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAll should GET /api/surveys', () => {
    const mockSurveys = [{ id: 1, title: 'Test' }];

    service.getAll().subscribe((surveys) => {
      expect(surveys).toEqual(mockSurveys);
    });

    const req = httpMock.expectOne('/api/surveys');
    expect(req.request.method).toBe('GET');
    req.flush(mockSurveys);
  });

  it('getOne should GET /api/surveys/:id', () => {
    service.getOne(1).subscribe((survey) => {
      expect(survey.title).toBe('Test');
    });

    const req = httpMock.expectOne('/api/surveys/1');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 1, title: 'Test', questions: [] });
  });

  it('create should POST /api/surveys', () => {
    const payload = { title: 'New', questions: [] };

    service.create(payload).subscribe((result) => {
      expect(result.id).toBe(1);
    });

    const req = httpMock.expectOne('/api/surveys');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 1, ...payload });
  });

  it('update should PUT /api/surveys/:id', () => {
    service.update(1, { title: 'Updated' }).subscribe((result) => {
      expect(result.title).toBe('Updated');
    });

    const req = httpMock.expectOne('/api/surveys/1');
    expect(req.request.method).toBe('PUT');
    req.flush({ id: 1, title: 'Updated' });
  });

  it('toggleActive should PATCH /api/surveys/:id/toggle', () => {
    service.toggleActive(1).subscribe((result) => {
      expect(result.isActive).toBe(false);
    });

    const req = httpMock.expectOne('/api/surveys/1/toggle');
    expect(req.request.method).toBe('PATCH');
    req.flush({ id: 1, isActive: false });
  });

  it('delete should DELETE /api/surveys/:id', () => {
    service.delete(1).subscribe();

    const req = httpMock.expectOne('/api/surveys/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('getResults should GET /api/surveys/:id/results', () => {
    service.getResults(1).subscribe((result) => {
      expect(result.totalResponses).toBe(5);
    });

    const req = httpMock.expectOne('/api/surveys/1/results');
    req.flush({ surveyId: 1, totalResponses: 5, questions: [] });
  });

  it('getBySlug should GET /api/surveys/public/:slug', () => {
    service.getBySlug('test-slug').subscribe((result) => {
      expect(result.slug).toBe('test-slug');
    });

    const req = httpMock.expectOne('/api/surveys/public/test-slug');
    req.flush({ id: 1, slug: 'test-slug', questions: [] });
  });

  it('submitResponse should POST /api/surveys/public/:slug/respond', () => {
    const data = { answers: [{ questionId: 1, optionId: 1 }] };

    service.submitResponse('test-slug', data).subscribe((result) => {
      expect(result.message).toContain('exitosamente');
    });

    const req = httpMock.expectOne('/api/surveys/public/test-slug/respond');
    expect(req.request.method).toBe('POST');
    req.flush({ message: '¡Respuesta enviada exitosamente!' });
  });
});
