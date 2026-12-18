import { NextResponse } from 'next/server';
import { BLOCK, clientIp, grokJson, limited } from '@/lib/xai';

export const runtime = 'nodejs';
export const maxDuration = 60;

// Generic AI endpoint used by the engine (swaps, foot/urine photo reading, analytics insights, slip summary). Backed by Grok (xAI).
export async function POST(req: Request) {
  if (!process.env.XAI_API_KEY) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  if (limited(clientIp(req))) return NextResponse.json({ error: 'rate_limited' }, { status: 429 });

  let body: { prompt?: unknown; images?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  const prompt = String(body.prompt ?? '').slice(0, 12000);
  if (!prompt) return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  const images = (Array.isArray(body.images) ? body.images : [])
    .filter((u): u is string => typeof u === 'string' && u.startsWith('data:image/') && u.length < 2_000_000)
    .slice(0, 2);

  const r = await grokJson({ user: prompt, images, system: 'Reply with a single JSON object only.' });
  if (!r.ok) {
    const status = r.error === 'rate_limited' ? 429 : r.error === 'not_configured' ? 503 : 502;
    return NextResponse.json({ error: r.error }, { status });
  }
  if (BLOCK.test(JSON.stringify(r.json))) return NextResponse.json({ error: 'unparseable' }, { status: 502 });
  return NextResponse.json({ json: r.json });
}
