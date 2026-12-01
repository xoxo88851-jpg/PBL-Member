import { createHmac, timingSafeEqual } from 'node:crypto';
import { config } from '../config.js';

export function createToken(user) {
  const payload = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString('base64url');
  const signature = createHmac('sha256', config.tokenSecret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function readToken(token) {
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = createHmac('sha256', config.tokenSecret).update(payload).digest();
  const received = Buffer.from(signature, 'base64url');
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;
  try {
    const user = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return user.exp > Date.now() ? { id: user.id, name: user.name, email: user.email } : null;
  } catch {
    return null;
  }
}

export function userFromRequest(req) {
  return readToken(req.headers.authorization?.replace(/^Bearer\s+/i, ''));
}
