import { handleBrief } from './routes/brief.js';
import { handleAgent } from './routes/agent.js';
import { handleConfigGet, handleConfigPut } from './routes/config.js';

const DEV_ORIGINS = ['http://localhost:8787', 'http://localhost:51130', 'http://127.0.0.1:51130'];

function getAllowedOrigin(origin, env) {
  const prod = env.ALLOWED_ORIGIN || 'https://empire.cwenterprises.net';
  if (origin === prod || DEV_ORIGINS.includes(origin)) return origin;
  return prod;
}

function withCors(res, origin, env) {
  const headers = new Headers(res.headers);
  headers.set('Access-Control-Allow-Origin', getAllowedOrigin(origin, env));
  headers.set('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type');
  headers.set('Vary', 'Origin');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      return withCors(new Response(null, { status: 204 }), origin, env);
    }

    let res;
    if (url.pathname === '/brief' && request.method === 'GET') {
      res = await handleBrief(env);
    } else if (url.pathname.startsWith('/agent/') && request.method === 'GET') {
      res = await handleAgent(url.pathname.split('/')[2], env);
    } else if (url.pathname === '/config' && request.method === 'GET') {
      res = await handleConfigGet(env);
    } else if (url.pathname === '/config' && request.method === 'PUT') {
      res = await handleConfigPut(request, env);
    } else {
      res = new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return withCors(res, origin, env);
  },
};
