import fs from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';

let font: Buffer | null | undefined;

/**
 * Branded 1200×630 social preview: /og?title=...&kicker=...
 *
 * Deliberately uses only solid colours and plain flex layout (no CSS
 * gradients or SVG gradients): the previous version returned HTTP 500 in
 * production, which broke the og:image / twitter:image of every page.
 * The custom font is loaded best-effort — if the font file is not
 * available in the serverless bundle, the card renders in a system
 * sans-serif instead of failing.
 */
async function loadFont(): Promise<Buffer | null> {
  if (font !== undefined) return font;
  try {
    font = await fs.readFile(path.join(process.cwd(), 'app/fonts/lilita-one.woff'));
  } catch {
    font = null;
  }
  return font;
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const title = (q.get('title') || 'Enter the arena. Compete. Win.').slice(0, 110);
  const kicker = (q.get('kicker') || 'Free competitive skill games').slice(0, 60);
  const data = await loadFont();
  const size = title.length > 60 ? 64 : title.length > 34 ? 78 : 96;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', backgroundColor: '#07070a', color: '#ffffff', fontFamily: data ? 'Lilita' : 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ display: 'flex', backgroundColor: '#e9b949', color: '#07070a', fontSize: 34, padding: '10px 18px', borderRadius: 12, marginRight: 18 }}>RA</div>
          <div style={{ display: 'flex', fontSize: 40 }}><span>RIVAL</span><span style={{ color: '#e9b949' }}>ARCADE</span></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 26, color: '#e9b949', textTransform: 'uppercase', marginBottom: 18 }}>{kicker}</div>
          <div style={{ display: 'flex', fontSize: size, lineHeight: 1.02, maxWidth: 1000 }}>{title}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 26, color: '#a1a1b5' }}>
          <span>Same seed · Fair fight · No pay-to-win</span>
          <span style={{ display: 'flex', backgroundColor: '#e9b949', color: '#07070a', padding: '12px 26px', borderRadius: 14 }}>PLAY FREE</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      ...(data ? { fonts: [{ name: 'Lilita', data, weight: 400 as const }] } : {}),
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' },
    },
  );
}
