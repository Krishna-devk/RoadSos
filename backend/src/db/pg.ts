import { Pool } from 'pg';

let pool: Pool | null = null;

/**
 * Returns a shared PostgreSQL Connection Pool instance.
 */
export function getDbPool(): Pool {
  if (!pool) {
    const connectionUri = process.env.DATABASE_URL;
    if (!connectionUri) {
      throw new Error('Database Pool: DATABASE_URL environment variable is not defined!');
    }
    
    console.log('Database Pool: Initializing PostgreSQL connection pool using DATABASE_URL...');
    
    // Automatically enable SSL overrides for secure cloud environments (e.g. Neon DB, AWS RDS)
    const requiresSsl = connectionUri.includes('sslmode=require') || 
                        connectionUri.includes('neon.tech') || 
                        connectionUri.includes('database.azure.com') ||
                        connectionUri.includes('rds.amazonaws.com');
                        
    pool = new Pool({
      connectionString: connectionUri,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      ssl: requiresSsl ? { rejectUnauthorized: false } : undefined
    });
  }
  return pool;
}
