import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ResultsGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('joinSurvey')
  handleJoinSurvey(
    @MessageBody() surveyId: number,
    @ConnectedSocket() client: Socket,
  ) {
    const room = `survey-${surveyId}`;
    client.join(room);
    return { event: 'joined', room };
  }

  @SubscribeMessage('leaveSurvey')
  handleLeaveSurvey(
    @MessageBody() surveyId: number,
    @ConnectedSocket() client: Socket,
  ) {
    const room = `survey-${surveyId}`;
    client.leave(room);
  }

  emitNewResponse(surveyId: number, results: any) {
    this.server.to(`survey-${surveyId}`).emit('newResponse', results);
  }
}
