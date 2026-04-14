import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./admin/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./admin/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent
          ),
      },
      {
        path: 'surveys/new',
        loadComponent: () =>
          import('./admin/survey-form/survey-form.component').then(
            (m) => m.SurveyFormComponent
          ),
      },
      {
        path: 'surveys/:id/edit',
        loadComponent: () =>
          import('./admin/survey-form/survey-form.component').then(
            (m) => m.SurveyFormComponent
          ),
      },
      {
        path: 'surveys/:id/results',
        loadComponent: () =>
          import('./admin/survey-results/survey-results.component').then(
            (m) => m.SurveyResultsComponent
          ),
      },
    ],
  },
  {
    path: 'survey/:slug',
    loadComponent: () =>
      import('./public/survey-respond/survey-respond.component').then(
        (m) => m.SurveyRespondComponent
      ),
  },
  {
    path: 'survey/:slug/gracias',
    loadComponent: () =>
      import('./public/thank-you/thank-you.component').then(
        (m) => m.ThankYouComponent
      ),
  },
  { path: '', redirectTo: 'admin', pathMatch: 'full' },
  {
    path: '**',
    loadComponent: () =>
      import('./public/not-found/not-found.component').then(
        (m) => m.NotFoundComponent
      ),
  },
];
