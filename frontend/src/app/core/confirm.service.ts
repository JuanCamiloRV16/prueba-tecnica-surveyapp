import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { take } from 'rxjs/operators';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private confirmSubject = new Subject<ConfirmOptions>();
  private responseSubject = new Subject<boolean>();

  confirm$ = this.confirmSubject.asObservable();

  open(options: ConfirmOptions): Observable<boolean> {
    this.confirmSubject.next(options);
    return this.responseSubject.asObservable().pipe(take(1));
  }

  respond(result: boolean) {
    this.responseSubject.next(result);
  }
}
