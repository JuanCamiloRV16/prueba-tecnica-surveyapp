import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SurveyService, SurveyData } from '../../core/survey.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { ConfirmService } from '../../core/confirm.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  surveys: SurveyData[] = [];
  loading = true;
  copiedSlug = '';
  errorMsg = '';

  constructor(
    private surveyService: SurveyService,
    private authService: AuthService,
    private toast: ToastService,
    private confirm: ConfirmService
  ) {}

  ngOnInit() {
    this.loadSurveys();
  }

  loadSurveys() {
    this.loading = true;
    this.errorMsg = '';
    this.surveyService.getAll().subscribe({
      next: (surveys) => {
        this.surveys = surveys;
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = `Error cargando encuestas: ${err.status} ${err.message}`;
        console.error('loadSurveys error:', err);
        this.loading = false;
      },
    });
  }

  toggleActive(survey: SurveyData) {
    this.surveyService.toggleActive(survey.id!).subscribe({
      next: (updated) => {
        survey.isActive = updated.isActive;
        this.toast.success(survey.isActive ? `"${survey.title}" activada` : `"${survey.title}" desactivada`);
      },
      error: () => this.toast.error('Error al cambiar estado de la encuesta'),
    });
  }

  deleteSurvey(survey: SurveyData) {
    this.confirm.open({
      title: 'Eliminar encuesta',
      message: `¿Estás seguro de que deseas eliminar "${survey.title}"? Esta acción no se puede deshacer.`,
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      type: 'danger',
    }).subscribe((confirmed) => {
      if (!confirmed) return;
      this.surveyService.delete(survey.id!).subscribe({
        next: () => {
          this.surveys = this.surveys.filter((s) => s.id !== survey.id);
          this.toast.success(`"${survey.title}" eliminada correctamente`);
        },
        error: () => this.toast.error('Error al eliminar la encuesta'),
      });
    });
  }

  copyLink(slug: string) {
    const url = `${window.location.origin}/survey/${slug}`;
    navigator.clipboard.writeText(url);
    this.copiedSlug = slug;
    this.toast.info('Link copiado al portapapeles');
    setTimeout(() => (this.copiedSlug = ''), 2000);
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('es-CO', {
      timeZone: 'America/Bogota',
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true
    });
  }

  logout() {
    this.authService.logout();
  }
}
