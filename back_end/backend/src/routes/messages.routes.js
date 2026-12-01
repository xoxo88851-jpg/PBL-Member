import { requireUser } from '../middleware/require-user.js';
import { readJson } from '../http/json.js';
import { createMessage, listMessages } from '../services/messages.service.js';

export async function messagesRoute(req, pathname) {
  const route = pathname.match(/^\/api\/tasks\/([^/]+)\/messages$/);
  if (!route) return null;
  const user = requireUser(req);
  const taskId = decodeURIComponent(route[1]);
  if (req.method === 'GET') return { status: 200, body: await listMessages(taskId) };
  if (req.method === 'POST') {
    return { status: 201, body: await createMessage(taskId, await readJson(req), user) };
  }
  return null;
}
