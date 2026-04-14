import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OptionData {
  id?: number;
  text: string;
  order?: number;
}

export interface QuestionData {
  id?: number;
  text: string;
  type: 'MULTIPLE_CHOICE' | 'FREE_TEXT' | 'SCALE' | 'YES_NO';
  order?: number;
  required?: boolean;
  options?: OptionData[];
}

export interface SurveyData {
  id?: number;
  title: string;
  description?: string;
  slug?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  questions: QuestionData[];
}

export interface SubmitAnswer {
  questionId: number;
  optionId?: number;
  textValue?: string;
  numericValue?: number;
}

export interface SubmitResponse {
  respondentName?: string;
  answers: SubmitAnswer[];
}

export interface SurveyResults {
  surveyId: number;
  title: string;
  totalResponses: number;
  questions: QuestionResult[];
}

export interface QuestionResult {
  questionId: number;
  text: string;
  type: string;
  totalAnswers: number;
  data: any;
}

@Injectable({ providedIn: 'root' })
export class SurveyService {
  private apiUrl = '/api/surveys';

  constructor(private http: HttpClient) {}

  // Admin endpoints
  getAll(): Observable<SurveyData[]> {
    return this.http.get<SurveyData[]>(this.apiUrl);
  }

  getOne(id: number): Observable<SurveyData> {
    return this.http.get<SurveyData>(`${this.apiUrl}/${id}`);
  }

  create(survey: Partial<SurveyData>): Observable<SurveyData> {
    return this.http.post<SurveyData>(this.apiUrl, survey);
  }

  update(id: number, survey: Partial<SurveyData>): Observable<SurveyData> {
    return this.http.put<SurveyData>(`${this.apiUrl}/${id}`, survey);
  }

  toggleActive(id: number): Observable<SurveyData> {
    return this.http.patch<SurveyData>(`${this.apiUrl}/${id}/toggle`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getResults(id: number): Observable<SurveyResults> {
    return this.http.get<SurveyResults>(`${this.apiUrl}/${id}/results`);
  }

  // Public endpoints
  getBySlug(slug: string): Observable<SurveyData> {
    return this.http.get<SurveyData>(`${this.apiUrl}/public/${slug}`);
  }

  submitResponse(slug: string, data: SubmitResponse): Observable<any> {
    return this.http.post(`${this.apiUrl}/public/${slug}/respond`, data);
  }
}
