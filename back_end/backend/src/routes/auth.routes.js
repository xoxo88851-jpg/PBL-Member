import { login } from '../auth/auth.service.js';
import { requireUser } from '../middleware/require-user.js';
import { readJson } from '../http/json.js';

export async function authRoute(req, pathname) {
  if (req.method === 'POST' && pathname === '/api/auth/login') {
    return { status: 200, body: login(await readJson(req)) };
  }
  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    requireUser(req);
    return { status: 200, body: { ok: true } };
  }
  return null;
}
