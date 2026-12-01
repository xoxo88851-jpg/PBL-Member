import { randomUUID } from 'node:crypto';
import { httpError } from '../http/errors.js';
import { readStore, updateStore } from '../storage/json-store.js';

export async function listTasks() {
  const store = await readStore();
  return store.tasks.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function createTask(body, user) {
  if (!body.title?.trim() || !body.description?.trim() || !body.address?.trim()) {
    throw httpError(400, '제목, 설명, 동네를 입력해주세요.');
  }
  const task = {
    id: randomUUID(), title: String(body.title).trim(), category: String(body.category || '기타'),
    description: String(body.description).trim(), reward: Number(body.reward || 0),
    minutes: Number(body.minutes || 1), urgency: String(body.urgency || '오늘 중'),
    address: String(body.address).trim(), status: 'open', created_at: new Date().toISOString(),
    owner_name: user.name, owner_id: user.id
  };
  await updateStore(store => store.tasks.unshift(task));
  return task;
}

export async function acceptTask(id, user) {
  return updateStore(store => {
    const task = store.tasks.find(item => item.id === id);
    if (!task) throw httpError(404, '요청을 찾을 수 없습니다.');
    if (task.status !== 'open') throw httpError(409, '이미 수락된 요청입니다.');
    if (task.owner_id === user.id) throw httpError(403, '내가 등록한 요청은 수락할 수 없습니다.');
    task.status = 'matched';
    task.helper_id = user.id;
    task.helper_name = user.name;
    return task;
  });
}

export async function completeTask(id, user) {
  return updateStore(store => {
    const task = store.tasks.find(item => item.id === id);
    if (!task) throw httpError(404, '요청을 찾을 수 없습니다.');
    if (task.owner_id !== user.id) throw httpError(403, '요청을 등록한 사람만 완료 처리할 수 있습니다.');
    task.status = 'completed';
    return task;
  });
}
