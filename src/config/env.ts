import 'dotenv/config';

export interface AppConfig {
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  defaultLocale: string;
}

const port = Number(process.env.PORT ?? 3000);

if (Number.isNaN(port)) {
  throw new Error('PORT must be a number');
}

const config: AppConfig = {
  port,
  databaseUrl: process.env.DATABASE_URL ?? 'sqlite://./data/dev.sqlite',
  jwtSecret: process.env.JWT_SECRET ?? 'development-secret',
  defaultLocale: process.env.DEFAULT_LOCALE ?? 'tr',
};

export default config;
