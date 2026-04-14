import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="not-found">
      <div class="card">
        <h1>404</h1>
        <p>Página no encontrada</p>
        <a routerLink="/" class="btn">Ir al inicio</a>
      </div>
    </div>
  `,
  styles: [`
    .not-found {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f7fa;
    }
    .card { text-align: center; }
    h1 { font-size: 5rem; color: #667eea; margin: 0; }
    p { color: #666; font-size: 1.2rem; }
    .btn {
      display: inline-block;
      margin-top: 1rem;
      padding: 0.75rem 2rem;
      background: #667eea;
      color: white;
      text-decoration: none;
      border-radius: 10px;
    }
  `],
})
export class NotFoundComponent {}
