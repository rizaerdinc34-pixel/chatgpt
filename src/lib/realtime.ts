import { EventEmitter } from 'events';
import { Server } from 'http';
import { Response } from 'express';
import { Server as SocketIOServer } from 'socket.io';

export interface RealtimeEvent<T = unknown> {
  type: string;
  payload: T;
}

class RealtimeGateway {
  private io?: SocketIOServer;

  private emitter = new EventEmitter();

  private sseClients = new Set<Response>();

  init(server: Server) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: '*',
      },
    });
  }

  registerSse(res: Response) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    this.sseClients.add(res);

    res.write(`event: connected\ndata: {}\n\n`);

    res.on('close', () => {
      this.sseClients.delete(res);
    });
  }

  emit<T>(event: RealtimeEvent<T>) {
    this.io?.emit(event.type, event.payload);
    this.sseClients.forEach((client) => {
      client.write(`event: ${event.type}\n`);
      client.write(`data: ${JSON.stringify(event.payload)}\n\n`);
    });
    this.emitter.emit(event.type, event.payload);
  }

  on<T>(type: string, listener: (payload: T) => void) {
    this.emitter.on(type, listener as unknown as (...args: unknown[]) => void);
  }
}

export const realtimeGateway = new RealtimeGateway();

export default realtimeGateway;
