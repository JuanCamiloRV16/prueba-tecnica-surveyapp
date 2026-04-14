import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private socket: Socket | null = null;
  private newResponse$ = new Subject<any>();

  connect(): void {
    if (this.socket?.connected) return;
    this.socket = io('/', {
      transports: ['websocket', 'polling'],
    });
    this.socket.on('newResponse', (data: any) => {
      this.newResponse$.next(data);
    });
  }

  joinSurvey(surveyId: number): void {
    this.connect();
    this.socket?.emit('joinSurvey', surveyId);
  }

  leaveSurvey(surveyId: number): void {
    this.socket?.emit('leaveSurvey', surveyId);
  }

  onNewResponse(): Observable<any> {
    return this.newResponse$.asObservable();
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }
}
