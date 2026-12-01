import { randomUUID } from 'node:crypto';
import { httpError } from '../http/errors.js';
import { readStore, updateStore } from '../storage/json-store.js';

export async function listMessages(taskId) {
  const store = await readStore();
  return store.messages.filter(message => message.task_id === taskId);
}

export async function createMessage(taskId, body, user) {
  const text = String(body.body || '').trim();
  if (!text) throw httpError(400, '메시지를 입력해주세요.');
  if (text.length > 2000) throw httpError(400, '메시지는 2,000자 이내로 입력해주세요.');
  const message = {
    id: randomUUID(), task_id: taskId, sender_id: user.id, sender_name: user.name,
    body: text, created_at: new Date().toISOString()
  };
  await updateStore(store => store.messages.push(message));
  return message;
}
