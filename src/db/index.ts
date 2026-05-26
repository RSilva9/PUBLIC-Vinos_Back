import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { DATABASE_URL } from '../config/config'

const pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: false
});

export const db = drizzle({ client: pool });