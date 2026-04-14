import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { SurveyService, QuestionData } from '../../core/survey.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-survey-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './survey-form.component.html',
  styleUrl: './survey-form.component.scss',
})
export class SurveyFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode = false;
  surveyId: number | null = null;
  loading = false;
  saving = false;

  questionTypes = [
    { value: 'MULTIPLE_CHOICE', label: 'Opción múltiple' },
    { value: 'FREE_TEXT', label: 'Texto libre' },
    { value: 'SCALE', label: 'Escala (1-10)' },
    { value: 'YES_NO', label: 'Sí / No' },
  ];

  constructor(
    private fb: FormBuilder,
    private surveyService: SurveyService,
    private route: ActivatedRoute,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.initForm();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.surveyId = +id;
      this.loadSurvey(this.surveyId);
    }
  }

  private initForm() {
    this.form = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      questions: this.fb.array([]),
    });
  }

  get questions(): FormArray {
    return this.form.get('questions') as FormArray;
  }

  getOptions(qi: number): FormArray {
    return this.questions.at(qi).get('options') as FormArray;
  }

  addQuestion() {
    const type = 'MULTIPLE_CHOICE';
    this.questions.push(
      this.fb.group({
        text: ['', Validators.required],
        type: [type, Validators.required],
        required: [false],
        options: this.fb.array(
          type === 'MULTIPLE_CHOICE'
            ? [this.createOption(), this.createOption()]
            : []
        ),
      })
    );
  }

  removeQuestion(index: number) {
    this.questions.removeAt(index);
  }

  createOption(): FormGroup {
    return this.fb.group({
      text: ['', Validators.required],
    });
  }

  addOption(qi: number) {
    this.getOptions(qi).push(this.createOption());
  }

  removeOption(qi: number, oi: number) {
    this.getOptions(qi).removeAt(oi);
  }

  onTypeChange(qi: number) {
    const q = this.questions.at(qi);
    const type = q.get('type')!.value;
    const opts = q.get('options') as FormArray;
    if (type === 'MULTIPLE_CHOICE') {
      while (opts.length < 2) opts.push(this.createOption());
    } else {
      opts.clear();
    }
  }

  private loadSurvey(id: number) {
    this.loading = true;
    this.surveyService.getOne(id).subscribe({
      next: (survey) => {
        this.form.patchValue({
          title: survey.title,
          description: survey.description,
        });
        const qArr = this.questions;
        qArr.clear();
        survey.questions
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .forEach((q: QuestionData) => {
            const opts = this.fb.array(
              (q.options || []).map((o) => this.fb.group({ text: [o.text, Validators.required] }))
            );
            qArr.push(
              this.fb.group({
                text: [q.text, Validators.required],
                type: [q.type, Validators.required],
                required: [q.required || false],
                options: opts,
              })
            );
          });
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.router.navigate(['/admin']);
      },
    });
  }

  onSubmit() {
    if (this.form.invalid) return;

    this.saving = true;
    const value = this.form.value;
    const payload = {
      title: value.title,
      description: value.description,
      questions: value.questions.map((q: any, i: number) => ({
        text: q.text,
        type: q.type,
        order: i,
        required: q.required,
        options:
          q.type === 'MULTIPLE_CHOICE'
            ? q.options.map((o: any, j: number) => ({ text: o.text, order: j }))
            : [],
      })),
    };

    const request$ = this.isEditMode
      ? this.surveyService.update(this.surveyId!, payload)
      : this.surveyService.create(payload);

    request$.subscribe({
      next: () => {
        this.toast.success(this.isEditMode ? 'Encuesta actualizada correctamente' : 'Encuesta creada correctamente');
        this.router.navigate(['/admin']);
      },
      error: () => {
        this.toast.error('Error al guardar la encuesta');
        this.saving = false;
      },
    });
  }
}
