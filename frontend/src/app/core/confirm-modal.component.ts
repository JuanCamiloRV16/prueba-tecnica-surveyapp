import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ConfirmService, ConfirmOptions } from './confirm.service';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (visible) {
      <div class="modal-overlay" (click)="cancel()">
        <div class="modal-content" [class]="'modal-' + (options.type || 'danger')" (click)="$event.stopPropagation()">
          <div class="modal-icon">
            @switch (options.type || 'danger') {
              @case ('danger') { 🗑 }
              @case ('warning') { ⚠️ }
              @case ('info') { ℹ️ }
            }
          </div>
          <h3 class="modal-title">{{ options.title }}</h3>
          <p class="modal-message">{{ options.message }}</p>
          <div class="modal-actions">
            <button class="btn btn-modal-cancel" (click)="cancel()">
              {{ options.cancelText || 'Cancelar' }}
            </button>
            <button class="btn btn-modal-confirm" [class]="'btn-confirm-' + (options.type || 'danger')" (click)="confirm()">
              {{ options.confirmText || 'Confirmar' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9998;
      animation: fadeIn 0.2s ease-out;
      backdrop-filter: blur(4px);
    }

    .modal-content {
      background: white;
      border-radius: 16px;
      padding: 2rem;
      max-width: 420px;
      width: 90%;
      text-align: center;
      animation: scaleIn 0.2s ease-out;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
    }

    .modal-icon {
      font-size: 2.5rem;
      margin-bottom: 0.75rem;
    }

    .modal-title {
      margin: 0 0 0.5rem;
      font-size: 1.25rem;
      color: #1a1a2e;
    }

    .modal-message {
      margin: 0 0 1.5rem;
      color: #64748b;
      font-size: 0.95rem;
      line-height: 1.5;
    }

    .modal-actions {
      display: flex;
      gap: 0.75rem;
      justify-content: center;
    }

    .btn {
      padding: 0.65rem 1.5rem;
      border-radius: 8px;
      border: none;
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-modal-cancel {
      background: #f1f5f9;
      color: #475569;
    }

    .btn-modal-cancel:hover {
      background: #e2e8f0;
    }

    .btn-confirm-danger {
      background: linear-gradient(135deg, #ef4444, #dc2626);
      color: white;
    }

    .btn-confirm-danger:hover {
      background: linear-gradient(135deg, #dc2626, #b91c1c);
    }

    .btn-confirm-warning {
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: white;
    }

    .btn-confirm-warning:hover {
      background: linear-gradient(135deg, #d97706, #b45309);
    }

    .btn-confirm-info {
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      color: white;
    }

    .btn-confirm-info:hover {
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes scaleIn {
      from {
        transform: scale(0.9);
        opacity: 0;
      }
      to {
        transform: scale(1);
        opacity: 1;
      }
    }
  `],
})
export class ConfirmModalComponent implements OnInit, OnDestroy {
  visible = false;
  options: ConfirmOptions = { title: '', message: '' };
  private sub?: Subscription;

  constructor(private confirmService: ConfirmService) {}

  ngOnInit() {
    this.sub = this.confirmService.confirm$.subscribe((opts) => {
      this.options = opts;
      this.visible = true;
    });
  }

  confirm() {
    this.visible = false;
    this.confirmService.respond(true);
  }

  cancel() {
    this.visible = false;
    this.confirmService.respond(false);
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}
