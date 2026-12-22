import type { APIRoute } from 'astro';
import { LLMS_TXT } from '../data/llms';

export const GET: APIRoute = () =>
  new Response(LLMS_TXT, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
