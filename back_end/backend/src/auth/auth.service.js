import { config } from '../config.js';
import { createToken } from './token.js';
import { httpError } from '../http/errors.js';

export function login({ id, username, password }) {
  const accountId = String(id || username || '').trim();
  if (accountId !== config.demoAdminId || String(password || '') !== config.demoAdminPassword) {
    throw httpError(401, '아이디 또는 비밀번호가 올바르지 않습니다.');
  }
  const user = { id: 'local-admin', name: '관리자', email: config.demoAdminId };
  return { user, token: createToken(user) };
}
