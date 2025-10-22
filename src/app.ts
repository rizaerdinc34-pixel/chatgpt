import 'reflect-metadata';
import 'express-async-errors';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes';
import { AppError } from './utils/errors';
import realtimeGateway from './lib/realtime';

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(helmet());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/events', (_req, res) => {
  realtimeGateway.registerSse(res);
});

app.use('/api', routes);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message, details: err.details });
    return;
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

export default app;
