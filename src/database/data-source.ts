import { DataSource, DataSourceOptions } from 'typeorm';
import config from '../config/env';
import {
  Location,
  Movement,
  Notification,
  Reservation,
  Role,
  Scrap,
  Sharpening,
  Tool,
  User,
  Vendor,
  WorkOrder,
} from './entities';

const entities = [
  Role,
  User,
  Location,
  Tool,
  WorkOrder,
  Movement,
  Reservation,
  Scrap,
  Sharpening,
  Vendor,
  Notification,
];

function createOptions(url: string): DataSourceOptions {
  if (url.startsWith('sqlite://')) {
    const databasePath = url.replace('sqlite://', '');
    return {
      type: 'sqlite',
      database: databasePath,
      entities,
      migrations: ['dist/database/migrations/*.js'],
      synchronize: true,
      logging: false,
    };
  }

  return {
    type: 'postgres',
    url,
    entities,
    migrations: ['dist/database/migrations/*.js'],
    synchronize: false,
    logging: false,
  };
}

export const AppDataSource = new DataSource(createOptions(config.databaseUrl));

export default AppDataSource;
