import { Hono } from 'hono';
import twilio from 'twilio';

export const smsRouter = new Hono();

// Initialize Twilio Client
const accountSid = process.env.TWILIO_ACCOUNT_SID || '';
const authToken = process.env.TWILIO_AUTH_TOKEN || '';
const fromNumber = process.env.TWILIO_FROM_NUMBER || '';

const twilioClient = accountSid && authToken ? twilio(accountSid, authToken) : null;

// Track simple in-memory IP rate-limiting map
const rateLimitMap = new Map<string, number>();

/**
 * Server-side SMS gateway relay using Twilio.
 * Rate-limits requests to 1 SMS per IP per minute.
 */
smsRouter.post('/relay', async (c) => {
  try {
    const ip = c.req.header('x-forwarded-for') || 'local-developer';
    const now = Date.now();
    
    // Rate limit check: 1 message per minute
    if (rateLimitMap.has(ip)) {
      const lastSent = rateLimitMap.get(ip) || 0;
      if (now - lastSent < 60 * 1000) {
        return c.json({ error: 'Too many requests. Please wait 1 minute before resending.' }, 429);
      }
    }

    const body = await c.req.json();
    const { to, message } = body;

    if (!to || !message) {
      return c.json({ error: 'Missing phone number ("to") or "message" text payload.' }, 400);
    }

    if (!twilioClient) {
      console.log(`Backend Twilio Relay (Simulated): Sending SOS SMS to ${to}: "${message}"`);
      rateLimitMap.set(ip, now);
      return c.json({
        success: true,
        sid: `SM_MOCK_${Math.random().toString(36).substring(7)}`,
        simulated: true
      });
    }

    // Dispatch SMS through Twilio Cellular Gateway
    const response = await twilioClient.messages.create({
      body: message,
      to: to,
      from: fromNumber
    });

    console.log(`Backend Twilio Success: Sent SMS sid ${response.sid} to ${to}`);
    rateLimitMap.set(ip, now);
    
    return c.json({
      success: true,
      sid: response.sid,
      simulated: false
    });

  } catch (error: any) {
    console.log('Twilio gateway relay error:', error);
    return c.json({ error: error.message || 'Internal Twilio relay error.' }, 500);
  }
});
