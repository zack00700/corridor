import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { seedPorts } from './ports.seed';
import { seedTerminals } from './terminals.seed';
import { seedShippingServices } from './shipping-services.seed';
import { seedCorridors } from './corridors.seed';
import { seedWiki } from './wiki.seed';
import { seedVessels } from './vessels-registry.seed';

dotenv.config();

async function runSeeds() {
  const ds = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'corridorwiki',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'corridorwiki',
    logging: false,
  });

  await ds.initialize();
  console.log('[SEED] Connected to database');

  try {
    // Ordre important : ports → terminals → services → corridors
    await seedPorts(ds);
    await seedTerminals(ds);
    await seedShippingServices(ds);
    await seedCorridors(ds);
    await seedVessels(ds);
    await seedWiki(ds);
    console.log('[SEED] All seeds completed successfully');
  } catch (err) {
    console.error('[SEED] Error:', err);
    process.exit(1);
  } finally {
    await ds.destroy();
  }
}

runSeeds();
