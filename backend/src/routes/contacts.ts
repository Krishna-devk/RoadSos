import { Hono } from 'hono';
import { getDbPool } from '../db/pg';

export const contactsRouter = new Hono();

/**
 * Endpoint for mobile clients to query incremental emergency directory updates.
 * Accepts: { lastSyncedAt: ISO_Date_String }
 * Returns: { success: true, contacts: EmergencyContact[], updatedAt: ISO_Date_String }
 */
contactsRouter.post('/sync', async (c) => {
  try {
    const body = await c.req.json();
    const lastSyncedAt = body.lastSyncedAt || new Date(0).toISOString();
    
    console.log(`Backend Sync: Client requested updates since: ${lastSyncedAt}`);

    const pool = getDbPool();

    console.log(`Backend Sync: Querying PostgreSQL database for updates after ${lastSyncedAt}`);

    const result = await pool.query(
      'SELECT * FROM emergency_contacts WHERE updated_at > $1 ORDER BY updated_at ASC',
      [lastSyncedAt]
    );

    // Map database rows to the response model expected by the React Native app
    const contacts = result.rows.map(row => ({
      id: row.id,
      name: row.name,
      category: row.category,
      phone: row.phone,
      address: row.address,
      latitude: Number(row.latitude),
      longitude: Number(row.longitude),
      city: row.city,
      state: row.state,
      country: row.country,
      is_247: row.is_247 === 1 || row.is_247 === true ? 1 : 0,
      last_verified: row.last_verified ? new Date(row.last_verified).toISOString().split('T')[0] : null,
      source: row.source,
    }));

    console.log(`Backend Sync: Successfully found and formatted ${contacts.length} updated contacts.`);

    return c.json({
      success: true,
      contacts: contacts || [],
      updatedAt: new Date().toISOString()
    });

  } catch (error: any) {
    console.log('Contacts sync route error:', error);
    return c.json({ error: error.message || 'Internal Server Error' }, 500);
  }
});
