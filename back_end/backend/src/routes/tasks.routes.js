import { requireUser } from '../middleware/require-user.js';
import { readJson } from '../http/json.js';
import { acceptTask, completeTask, createTask, listTasks } from '../services/tasks.service.js';

export async function tasksRoute(req, pathname) {
  if (req.method === 'GET' && pathname === '/api/tasks') {
    return { status: 200, body: await listTasks() };
  }
  if (req.method === 'POST' && pathname === '/api/tasks') {
    const user = requireUser(req);
    return { status: 201, body: await createTask(await readJson(req), user) };
  }
  const action = pathname.match(/^\/api\/tasks\/([^/]+)\/(accept|complete)$/);
  if (!action || req.method !== 'POST') return null;
  const user = requireUser(req);
  const taskId = decodeURIComponent(action[1]);
  const task = action[2] === 'accept' ? await acceptTask(taskId, user) : await completeTask(taskId, user);
  return { status: 200, body: task };
}
