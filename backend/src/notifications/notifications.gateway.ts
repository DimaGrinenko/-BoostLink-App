import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Injectable, Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';

@Injectable()
@WebSocketGateway({
  cors: { origin: true, credentials: true },
  path: '/ws',
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly logger = new Logger(NotificationsGateway.name);

  constructor(private readonly jwt: JwtService) {}

  async handleConnection(socket: Socket) {
    try {
      const auth = socket.handshake.auth?.token ?? socket.handshake.headers.authorization?.replace(/^Bearer\s+/, '');
      if (!auth) {
        socket.emit('error', { code: 'NO_TOKEN' });
        socket.disconnect(true);
        return;
      }
      const payload = await this.jwt.verifyAsync<JwtUserPayload>(auth, {
        secret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
      });
      socket.data.user = payload;
      socket.join(`user:${payload.sub}`);
      socket.emit('hello', { userId: payload.sub });
    } catch (e) {
      this.logger.warn(`ws auth failed: ${(e as Error).message}`);
      socket.emit('error', { code: 'BAD_TOKEN' });
      socket.disconnect(true);
    }
  }

  handleDisconnect(socket: Socket) {
    const user = socket.data?.user as JwtUserPayload | undefined;
    if (user) this.logger.debug(`ws disconnect user:${user.sub}`);
  }

  emitToUser(userId: string, event: string, payload: Record<string, unknown>) {
    this.server?.to(`user:${userId}`).emit(event, { ...payload, at: new Date().toISOString() });
  }

  broadcast(event: string, payload: Record<string, unknown>) {
    this.server?.emit(event, { ...payload, at: new Date().toISOString() });
  }
}
