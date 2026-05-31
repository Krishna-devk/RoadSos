import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { contactsRouter } from './src/routes/contacts';
import { smsRouter } from './src/routes/sms';
import { healthRouter } from './src/routes/health';

const app = new Hono();

// Global Logger middleware
app.use('*', logger());

// Setup open CORS rules (Crucial for out-of-the-box Hackathon client testing!)
app.use(
  '*',
  cors({
    origin: '*', // open origins for emulator/device connectivity
    allowMethods: ['POST', 'GET', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  })
);

// Bind specific feature sub-routers
app.route('/api/contacts', contactsRouter);
app.route('/api/sms', smsRouter);
app.route('/api/health', healthRouter);

const port = parseInt(process.env.PORT || '3000', 10);
console.log(`RoadSoS Hono Bun Server: Launching on port ${port}...`);

export default {
  port,
  fetch: app.fetch,
};