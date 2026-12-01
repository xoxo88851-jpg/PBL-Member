import { createApp } from './src/app.js';
import { config } from './src/config.js';

const app = createApp();
app.listen(config.port, '0.0.0.0', () => {
  console.log(`Neighbor Hero API listening on http://0.0.0.0:${config.port}`);
});
