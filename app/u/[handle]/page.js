import { notFound } from 'next/navigation';
import Link from 'next/link';
import { redis } from '../../../lib/redis';
import { profile as defaultProfile } from '../../../lib/profile';

const HANDLE_RE = /^[a-z0-9_-]{2,40}$/;

export const dynamic = 'force-dynamic';

export default async function PublicCardPage({ params }) {
  const handle = String(params?.handle || '').trim().toLowerCase();
  if (!HANDLE_RE.test(handle)) {
    notFound();
  }

  let card = null;
  try {
    const stored = await redis.get(`profile:handle:${handle}`);
    if (stored) {
      card = typeof stored === 'string' ? JSON.parse(stored) : stored;
    }
  } catch {
    // ignore
  }

  if (!card && handle === 'demo') {
    card = defaultProfile;
  }

  if (!card) {
    notFound();
  }

  const fullName = `${card.firstName || ''} ${card.lastName || ''}`.trim() || handle;
  const links = Array.isArray(card.links) ? card.links : [];

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '32px 16px' }}>
      <article
        style={{
          width: '100%',
          maxWidth: '420px',
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.12)',
          padding: '28px',
          background: 'rgba(18,18,22,0.9)',
          color: '#fff',
        }}
      >
        <p style={{ fontSize: '12px', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
          Scanned Digital Card • @{handle}
        </p>
        <h1 style={{ fontSize: '28px', margin: '8px 0 4px' }}>{fullName}</h1>
        {card.email && <p style={{ fontSize: '14px', opacity: 0.8 }}>{card.email}</p>}
        {card.phone && <p style={{ fontSize: '14px', opacity: 0.8 }}>{card.phone}</p>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
          <a
            href={`/api/card?handle=${encodeURIComponent(handle)}&src=web`}
            style={{
              display: 'block',
              textAlign: 'center',
              padding: '12px 16px',
              borderRadius: '12px',
              background: '#ff6a2c',
              color: '#fff',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Save to Contacts (.vcf)
          </a>

          {card.phone && (
            <a
              href={`tel:${card.phone}`}
              style={{
                display: 'block',
                textAlign: 'center',
                padding: '10px 14px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.16)',
                color: '#fff',
                textDecoration: 'none',
              }}
            >
              Call {card.phone}
            </a>
          )}

          {links.map((l, i) => {
            const href = typeof l === 'string' ? l : l.url || l.link;
            const label = typeof l === 'string' ? l : l.label || href;
            if (!href) return null;
            return (
              <a
                key={`${i}-${href}`}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'block',
                  textAlign: 'center',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#fff',
                  textDecoration: 'none',
                }}
              >
                {label}
              </a>
            );
          })}
        </div>

        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <Link href="/" style={{ fontSize: '12px', opacity: 0.65, color: '#fff' }}>
            Powered by Scanned by NexLink Solutions
          </Link>
        </div>
      </article>
    </main>
  );
}
