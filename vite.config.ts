import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

const STORE_FILE = path.resolve(process.cwd(), '.local-dev-store.json');

interface DevStore {
  orders: Array<Record<string, unknown>>;
  sessions: Array<Record<string, unknown>>;
  layout: Array<Record<string, unknown>>;
  menuOverrides: Record<string, { price?: number; in_stock?: boolean }>;
  updatedAt: string;
}

function readDevStore(): DevStore {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8')) as Partial<DevStore>;
      return {
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        layout: Array.isArray(parsed.layout) ? parsed.layout : [],
        menuOverrides: parsed.menuOverrides && typeof parsed.menuOverrides === 'object' ? parsed.menuOverrides : {},
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
  } catch {
    // ignore corrupt dev file
  }
  return {
    orders: [],
    sessions: [],
    layout: [],
    menuOverrides: {},
    updatedAt: new Date().toISOString(),
  };
}

function writeDevStore(store: DevStore): void {
  store.updatedAt = new Date().toISOString();
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
}

function parseJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function egcoDevApiMiddleware(): Plugin {
  return {
    name: 'egco-dev-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '').split('?')[0];
        if (!url.startsWith('/api/')) return next();

        try {
          if (url === '/api/orders') {
            if (req.method === 'GET') {
              const store = readDevStore();
              return sendJson(res, 200, { orders: store.orders });
            }
            if (req.method === 'POST') {
              const body = (await parseJsonBody(req)) as { orders?: Array<Record<string, unknown>> };
              const store = readDevStore();
              if (Array.isArray(body.orders)) {
                store.orders = body.orders;
                writeDevStore(store);
              }
              return sendJson(res, 200, { ok: true, orders: store.orders });
            }
          }

          if (url === '/api/sessions') {
            if (req.method === 'GET') {
              const store = readDevStore();
              return sendJson(res, 200, { sessions: store.sessions });
            }
            if (req.method === 'POST') {
              const body = (await parseJsonBody(req)) as { sessions?: Array<Record<string, unknown>> };
              const store = readDevStore();
              if (Array.isArray(body.sessions)) {
                store.sessions = body.sessions;
                writeDevStore(store);
              }
              return sendJson(res, 200, { ok: true, sessions: store.sessions });
            }
          }

          if (url === '/api/layout') {
            if (req.method === 'GET') {
              const store = readDevStore();
              return sendJson(res, 200, { layout: store.layout });
            }
            if (req.method === 'POST') {
              const body = (await parseJsonBody(req)) as { layout?: Array<Record<string, unknown>> };
              const store = readDevStore();
              if (Array.isArray(body.layout)) {
                store.layout = body.layout;
                writeDevStore(store);
              }
              return sendJson(res, 200, { ok: true, layout: store.layout });
            }
          }

          if (url === '/api/menu') {
            if (req.method === 'GET') {
              const store = readDevStore();
              return sendJson(res, 200, { menuOverrides: store.menuOverrides });
            }
            if (req.method === 'POST') {
              const body = (await parseJsonBody(req)) as {
                id?: string;
                price?: number;
                in_stock?: boolean;
              };
              const store = readDevStore();
              if (body.id) {
                store.menuOverrides[body.id] = {
                  ...(store.menuOverrides[body.id] || {}),
                  ...(typeof body.price === 'number' ? { price: body.price } : {}),
                  ...(typeof body.in_stock === 'boolean' ? { in_stock: body.in_stock } : {}),
                };
                writeDevStore(store);
              }
              return sendJson(res, 200, { ok: true, menuOverrides: store.menuOverrides });
            }
          }

          return sendJson(res, 404, { error: 'Not found' });
        } catch (err) {
          return sendJson(res, 500, {
            error: err instanceof Error ? err.message : 'Dev middleware error',
          });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), egcoDevApiMiddleware()],
  css: {
    postcss: {
      plugins: [],
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  server: {
    port: 5173,
    host: true,
  },
});
