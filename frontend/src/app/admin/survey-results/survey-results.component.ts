import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { Subscription } from 'rxjs';
import { SurveyService, SurveyResults, QuestionResult } from '../../core/survey.service';
import { WebSocketService } from '../../core/websocket.service';

@Component({
  selector: 'app-survey-results',
  standalone: true,
  imports: [CommonModule, RouterModule, BaseChartDirective],
  templateUrl: './survey-results.component.html',
  styleUrl: './survey-results.component.scss',
})
export class SurveyResultsComponent implements OnInit, OnDestroy {
  results: SurveyResults | null = null;
  loading = true;
  surveyId!: number;
  private wsSub?: Subscription;

  // Chart configurations stored per question
  chartConfigs: Map<number, { type: ChartType; data: ChartConfiguration['data']; options: ChartConfiguration['options'] }> = new Map();

  constructor(
    private route: ActivatedRoute,
    private surveyService: SurveyService,
    private wsService: WebSocketService
  ) {}

  ngOnInit() {
    this.surveyId = +this.route.snapshot.paramMap.get('id')!;
    this.loadResults();

    // Subscribe to real-time updates
    this.wsService.joinSurvey(this.surveyId);
    this.wsSub = this.wsService.onNewResponse().subscribe((data) => {
      this.results = data;
      this.buildCharts();
    });
  }

  ngOnDestroy() {
    this.wsService.leaveSurvey(this.surveyId);
    this.wsService.disconnect();
    this.wsSub?.unsubscribe();
  }

  loadResults() {
    this.loading = true;
    this.surveyService.getResults(this.surveyId).subscribe({
      next: (data) => {
        this.results = data;
        this.buildCharts();
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  private buildCharts() {
    if (!this.results) return;
    this.chartConfigs.clear();

    for (const q of this.results.questions) {
      if (q.type === 'MULTIPLE_CHOICE') {
        this.chartConfigs.set(q.questionId, {
          type: 'bar',
          data: {
            labels: q.data.options.map((o: any) => o.text),
            datasets: [
              {
                label: 'Respuestas',
                data: q.data.options.map((o: any) => o.count),
                backgroundColor: this.getColors(q.data.options.length),
              },
            ],
          },
          options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
          },
        });
      } else if (q.type === 'YES_NO') {
        this.chartConfigs.set(q.questionId, {
          type: 'doughnut',
          data: {
            labels: ['Sí', 'No'],
            datasets: [
              {
                data: [q.data.yes, q.data.no],
                backgroundColor: ['#4caf50', '#f44336'],
              },
            ],
          },
          options: { responsive: true },
        });
      } else if (q.type === 'SCALE') {
        const dist = q.data.distribution;
        this.chartConfigs.set(q.questionId, {
          type: 'bar',
          data: {
            labels: Object.keys(dist),
            datasets: [
              {
                label: 'Respuestas',
                data: Object.values(dist) as number[],
                backgroundColor: '#667eea',
              },
            ],
          },
          options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
          },
        });
      }
    }
  }

  getChartConfig(questionId: number) {
    return this.chartConfigs.get(questionId);
  }

  private getColors(count: number): string[] {
    const palette = [
      '#667eea', '#764ba2', '#f093fb', '#4facfe',
      '#43e97b', '#fa709a', '#fee140', '#30cfd0',
      '#a18cd1', '#fbc2eb',
    ];
    return Array.from({ length: count }, (_, i) => palette[i % palette.length]);
  }
}
