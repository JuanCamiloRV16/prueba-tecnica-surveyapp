import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SurveyService, SurveyData, SubmitAnswer } from '../../core/survey.service';

@Component({
  selector: 'app-survey-respond',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './survey-respond.component.html',
  styleUrl: './survey-respond.component.scss',
})
export class SurveyRespondComponent implements OnInit {
  survey: SurveyData | null = null;
  form!: FormGroup;
  loading = true;
  submitting = false;
  error = '';
  notFound = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private surveyService: SurveyService
  ) {}

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug')!;
    this.surveyService.getBySlug(slug).subscribe({
      next: (survey) => {
        this.survey = survey;
        this.buildForm();
        this.loading = false;
      },
      error: () => {
        this.notFound = true;
        this.loading = false;
      },
    });
  }

  private buildForm() {
    const answers = this.survey!.questions.map((q) =>
      this.fb.group({
        questionId: [q.id],
        type: [q.type],
        required: [q.required],
        // For MULTIPLE_CHOICE: store optionId
        optionId: [null],
        // For FREE_TEXT: store text
        textValue: [''],
        // For SCALE: store numeric
        numericValue: [null],
        // For YES_NO: store 'sí' or 'no'
        yesNoValue: [''],
      })
    );

    this.form = this.fb.group({
      respondentName: [''],
      answers: this.fb.array(answers),
    });
  }

  get answers(): FormArray {
    return this.form.get('answers') as FormArray;
  }

  onSubmit() {
    // Validate required
    for (let i = 0; i < this.survey!.questions.length; i++) {
      const q = this.survey!.questions[i];
      const a = this.answers.at(i).value;
      if (q.required) {
        const hasAnswer =
          (q.type === 'MULTIPLE_CHOICE' && a.optionId) ||
          (q.type === 'FREE_TEXT' && a.textValue?.trim()) ||
          (q.type === 'SCALE' && a.numericValue) ||
          (q.type === 'YES_NO' && a.yesNoValue);
        if (!hasAnswer) {
          this.error = `La pregunta "${q.text}" es obligatoria.`;
          return;
        }
      }
    }

    this.submitting = true;
    this.error = '';

    const submitAnswers: SubmitAnswer[] = this.answers.controls
      .map((ctrl) => {
        const v = ctrl.value;
        const answer: SubmitAnswer = { questionId: v.questionId };
        switch (v.type) {
          case 'MULTIPLE_CHOICE':
            if (v.optionId) answer.optionId = +v.optionId;
            break;
          case 'FREE_TEXT':
            if (v.textValue) answer.textValue = v.textValue;
            break;
          case 'SCALE':
            if (v.numericValue) answer.numericValue = +v.numericValue;
            break;
          case 'YES_NO':
            if (v.yesNoValue) answer.textValue = v.yesNoValue;
            break;
        }
        return answer;
      })
      .filter(
        (a) => a.optionId || a.textValue || a.numericValue
      );

    this.surveyService
      .submitResponse(this.survey!.slug!, {
        respondentName: this.form.value.respondentName,
        answers: submitAnswers,
      })
      .subscribe({
        next: () => {
          this.router.navigate(['/survey', this.survey!.slug, 'gracias']);
        },
        error: (err) => {
          this.error = err.error?.message || 'Error al enviar respuesta';
          this.submitting = false;
        },
      });
  }
}
