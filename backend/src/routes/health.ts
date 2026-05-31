import { Hono } from 'hono';

export const healthRouter = new Hono();

healthRouter.get('/', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'RoadSoS Backend Server',
    environment: process.env.NODE_ENV || 'development'
  });
});
