import { Component } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-thank-you',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="thank-you">
      <div class="card">
        <div class="icon">🎉</div>
        <h1>¡Gracias por tu respuesta!</h1>
        <p>Tu opinión es muy valiosa para nosotros.</p>
        <a [routerLink]="['/survey', slug]" class="btn">Enviar otra respuesta</a>
      </div>
    </div>
  `,
  styles: [`
    .thank-you {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 1rem;
    }
    .card {
      background: white;
      border-radius: 20px;
      padding: 3rem;
      text-align: center;
      max-width: 450px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.15);
    }
    .icon { font-size: 4rem; margin-bottom: 1rem; }
    h1 { margin: 0 0 0.5rem; font-size: 1.5rem; color: #333; }
    p { color: #666; margin: 0 0 1.5rem; }
    .btn {
      display: inline-block;
      padding: 0.75rem 2rem;
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      text-decoration: none;
      border-radius: 10px;
      font-weight: 600;
    }
  `],
})
export class ThankYouComponent {
  slug: string;
  constructor(private route: ActivatedRoute) {
    this.slug = this.route.snapshot.paramMap.get('slug') || '';
  }
}
