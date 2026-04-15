import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * TypeORM CLI DataSource — utilisé par les commandes migration
 * npx typeorm migration:run -d src/database/data-source.ts
 */
export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'corridorwiki',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'corridorwiki',
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'],
  logging: true,
});
