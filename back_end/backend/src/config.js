import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const config = {
  port: Number(process.env.PORT || 3001),
  tokenSecret: process.env.API_TOKEN_SECRET || 'neighbor-hero-local-demo-secret-change-before-deploy',
  demoAdminId: process.env.DEMO_ADMIN_ID || 'admin',
  demoAdminPassword: process.env.DEMO_ADMIN_PASSWORD || '1',
  dataFile: process.env.DATA_FILE || path.join(backendRoot, 'data.json')
};
