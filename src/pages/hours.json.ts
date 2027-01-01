// Built to /hours.json at build time; another system fetches it.
import type { APIRoute } from 'astro';
import { pool } from '../data/pool';
import { hoursJson } from '../lib/hours';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(hoursJson(pool.hoursStatus, pool.periods, pool.exceptions), null, 2), {
    headers: { 'Content-Type': 'application/json' },
  });
