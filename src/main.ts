import { createServer } from 'http';
import app from './app';
import config from './config/env';
import AppDataSource from './database/data-source';
import realtimeGateway from './lib/realtime';

async function bootstrap() {
  try {
    await AppDataSource.initialize();
    console.log('Database connected');
  } catch (error) {
    console.error('Database connection error', error);
    process.exit(1);
  }

  const server = createServer(app);
  realtimeGateway.init(server);

  server.listen(config.port, () => {
    console.log(`Takimhane API listening on port ${config.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Fatal error during bootstrap', error);
  process.exit(1);
});
