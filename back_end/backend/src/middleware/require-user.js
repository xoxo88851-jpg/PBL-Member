import { userFromRequest } from '../auth/token.js';
import { httpError } from '../http/errors.js';

export function requireUser(req) {
  const user = userFromRequest(req);
  if (!user) throw httpError(401, '로그인이 필요합니다.');
  return user;
}
