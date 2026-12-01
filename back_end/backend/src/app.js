import http from 'node:http';
import { authRoute } from './routes/auth.routes.js';
import { tasksRoute } from './routes/tasks.routes.js';
import { messagesRoute } from './routes/messages.routes.js';
import { sendJson } from './http/json.js';

const routes = [authRoute, tasksRoute, messagesRoute];

export function createApp() {
  return http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      return res.end();
    }

    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      if (req.method === 'GET' && url.pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, service: 'neighbor-hero-backend' });
      }
      for (const route of routes) {
        const result = await route(req, url.pathname);
        if (result) return sendJson(res, result.status, result.body);
      }
      return sendJson(res, 404, { error: '요청한 API를 찾을 수 없습니다.' });
    } catch (error) {
      return sendJson(res, error.status || 500, { error: error.message || '서버 오류가 발생했습니다.' });
    }
  });
}
