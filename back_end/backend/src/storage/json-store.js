import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { initialData } from '../data/seed.js';

let writeQueue = Promise.resolve();

export async function readStore() {
  try {
    return JSON.parse(await readFile(config.dataFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return structuredClone(initialData);
    throw error;
  }
}

export function updateStore(change) {
  const operation = writeQueue.then(async () => {
    const store = await readStore();
    const result = await change(store);
    await mkdir(path.dirname(config.dataFile), { recursive: true });
    const tempFile = `${config.dataFile}.${randomUUID()}.tmp`;
    await writeFile(tempFile, JSON.stringify(store, null, 2), 'utf8');
    await rename(tempFile, config.dataFile);
    return result;
  });
  writeQueue = operation.catch(() => {});
  return operation;
}
