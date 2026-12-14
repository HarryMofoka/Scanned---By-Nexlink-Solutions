export const dynamic = 'force-dynamic';

import { redis } from '../../../lib/redis';
import { profile as defaultProfile } from '../../../lib/profile';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HANDLE_RE = /^[a-z0-9_-]{2,40}$/;
const ALLOWED_PROTOCOLS = new Set(['https:', 'http:', 'mailto:', 'tel:']);
const rateMap = new Map();

function checkRateLimit(request, key, limit = 30) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'local';
  const bucket = `${key}:${ip}`;
  const now = Date.now();
  const recent = (rateMap.get(bucket) || []).filter((t) => now - t < 60_000);
  if (recent.length >= limit) {
    rateMap.set(bucket, recent);
    return false;
  }
  recent.push(now);
  rateMap.set(bucket, recent);
  return true;
}

function escapeVCardValue(val) {
  return String(val || '')
    .replace(/\r?\n/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .trim();
}

function sanitizeFilename(val) {
  return String(val || 'contact').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 60) || 'contact';
}

function sanitizeUrl(raw) {
  const str = String(raw || '').trim();
  if (!str) return null;
  try {
    const parsed = new URL(str.includes('://') || str.startsWith('mailto:') || str.startsWith('tel:') ? str : `https://${str}`);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function validateProfilePayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Profile payload must be a JSON object.' };
  }
  const firstName = String(body.firstName || '').trim();
  const lastName = String(body.lastName || '').trim();
  const phone = String(body.phone || '').trim();
  const email = String(body.email || '').trim();
  const handle = body.handle ? String(body.handle).trim().toLowerCase() : 'default';

  if (!firstName || firstName.length > 80 || lastName.length > 80) {
    return { ok: false, error: 'firstName is required (max 80 chars).' };
  }
  if (email && !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Invalid email address format.' };
  }
  if (phone.length > 32) {
    return { ok: false, error: 'Phone number exceeds max length.' };
  }
  if (handle !== 'default' && !HANDLE_RE.test(handle)) {
    return { ok: false, error: 'Handle must be 2-40 lowercase letters, numbers, - or _.' };
  }

  const links = Array.isArray(body.links)
    ? body.links
        .slice(0, 12)
        .map((l) => {
          const url = sanitizeUrl(typeof l === 'string' ? l : l?.url || l?.link);
          return url ? { label: String(l?.label || 'Link').slice(0, 40), url } : null;
        })
        .filter(Boolean)
    : [];

  return {
    ok: true,
    handle,
    profile: { firstName, lastName, phone, email, links },
  };
}

export async function GET(request) {
  if (!checkRateLimit(request, 'card-get', 60)) {
    return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const rawHandle = (searchParams.get('handle') || 'default').trim().toLowerCase();
  const handle = rawHandle === 'default' || HANDLE_RE.test(rawHandle) ? rawHandle : 'default';
  const source = searchParams.get('src') || 'qr';

  try {
    await redis.incr('scans:total');
    const today = new Date().toISOString().slice(0, 10);
    await redis.incr(`scans:daily:${today}`);
    await redis.incr(`scans:handle:${handle}:${source}`);
  } catch (e) {
    console.error('Scan counter failed', e);
  }

  let profile = { ...defaultProfile };
  try {
    const key = handle === 'default' ? 'profile:data' : `profile:handle:${handle}`;
    const storedData = await redis.get(key);
    if (storedData) {
      const parsed = typeof storedData === 'string' ? JSON.parse(storedData) : storedData;
      if (parsed && typeof parsed === 'object') {
        profile = { ...profile, ...parsed };
      }
    }
  } catch (e) {
    console.error('Failed to read profile from Redis', e);
  }

  const links = Array.isArray(profile.links) ? profile.links : [];
  const fn = escapeVCardValue(profile.firstName || '');
  const ln = escapeVCardValue(profile.lastName || '');
  const full = escapeVCardValue(`${profile.firstName || ''} ${profile.lastName || ''}`.trim());

  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${ln};${fn};;;`,
    `FN:${full}`,
    profile.phone ? `TEL;TYPE=CELL:${escapeVCardValue(profile.phone)}` : null,
    profile.email ? `EMAIL:${escapeVCardValue(profile.email)}` : null,
    ...links
      .map((l) => sanitizeUrl(typeof l === 'string' ? l : l?.url || l?.link))
      .filter(Boolean)
      .map((u) => `URL:${escapeVCardValue(u)}`),
    'END:VCARD',
  ]
    .filter(Boolean)
    .join('\r\n');

  const filename = sanitizeFilename(`${profile.firstName || 'contact'}-${profile.lastName || 'card'}`);
  return new Response(vcard, {
    status: 200,
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': `inline; filename="${filename}.vcf"`,
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

export async function POST(request) {
  if (!checkRateLimit(request, 'card-post', 15)) {
    return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  // Require Bearer token authentication before mutating profile records
  const expectedSecret = process.env.CARD_API_SECRET || (process.env.NODE_ENV !== 'production' ? 'dev-card-secret' : '');
  const authHeader = request.headers.get('authorization') || '';
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!expectedSecret || !provided || provided !== expectedSecret) {
    return Response.json({ error: 'Unauthorized: valid Bearer token required.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const check = validateProfilePayload(body);
    if (!check.ok) {
      return Response.json({ error: check.error }, { status: 400 });
    }

    const key = check.handle === 'default' ? 'profile:data' : `profile:handle:${check.handle}`;
    await redis.set(key, JSON.stringify(check.profile));

    return Response.json(
      { success: true, handle: check.handle, profile: check.profile },
      { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } },
    );
  } catch (e) {
    console.error('Failed to save profile to Redis', e);
    return Response.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
