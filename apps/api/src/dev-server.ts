import { serve } from '@hono/node-server';
import { createOrbitApp } from './app.js';
import { getEnvFromProcess } from './config/env.js';
import { logEvent } from './lib/logger.js';

const port = Number(process.env.ORBIT_API_PORT ?? '8787');
const host = '127.0.0.1';

const app = createOrbitApp({
  fallbackEnv: getEnvFromProcess(),
});

serve(
  {
    fetch: app.fetch,
    port,
    hostname: host,
  },
  (info) => {
    logEvent('info', 'dev_server.listening', {
      url: `http://${info.address}:${info.port}`,
      storageMode: 'memory-dev',
    });
  },
);
