import Head from 'next/head';
import Link from 'next/link';
import { VIBES } from '../lib/stocks';

const v = VIBES.sunset;

export default function Home() {
  return (
    <>
      <Head>
        <title>Dearly</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="description" content="Make someone's whole day." />
        <meta name="theme-color" content={v.bg} />
      </Head>

      <main className="shell">
        <i className="blob b1" aria-hidden="true" />
        <i className="blob b2" aria-hidden="true" />
        <i className="blob b3" aria-hidden="true" />

        <div className="col">
          <span className="brand">DEARLY</span>
          <h1>Make someone&rsquo;s <span className="hi">whole day</span></h1>
          <p>
            A tiny card just for one person. Write it, drop a pic, hide a secret &mdash;
            then send the whole thing as a file. No app, no signup, no weirdness.
          </p>
          <Link href="/make" className="cta">Make one now</Link>
        </div>
      </main>

      <style jsx>{`
        .shell { position: relative; height: 100dvh; display: flex; align-items: center; justify-content: center;
          padding: 26px; overflow: hidden; background: ${v.bg}; color: ${v.ink}; }
        .blob { position: absolute; border-radius: 50%; filter: blur(70px); opacity: .5; pointer-events: none; z-index: 0;
          animation: floaty 18s ease-in-out infinite; }
        .b1 { width: 56vw; height: 56vw; left: -14vw; top: -12vw; background: ${v.b1}; }
        .b2 { width: 48vw; height: 48vw; right: -12vw; top: 22vh; background: ${v.b2}; animation-delay: -6s; }
        .b3 { width: 44vw; height: 44vw; left: 8vw; bottom: -14vw; background: ${v.b3}; animation-delay: -12s; }
        .col { position: relative; z-index: 2; width: 100%; max-width: 560px; display: flex; flex-direction: column;
          align-items: center; gap: 22px; text-align: center; }
        .brand { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 15px;
          letter-spacing: .2em; color: ${v.accent}; }
        h1 { font-size: clamp(42px, 9vw, 68px); line-height: .98; letter-spacing: -.035em; text-wrap: balance; }
        .hi { background: linear-gradient(180deg, transparent 58%, ${v.accent2} 58%); padding-inline: 2px; border-radius: 4px; }
        p { margin: 0; max-width: 36ch; font-size: 17px; line-height: 1.6; font-weight: 500; color: ${v.soft}; text-wrap: pretty; }
        .cta { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 17px; padding: 15px 32px;
          min-height: 52px; display: inline-flex; align-items: center; border-radius: 99px;
          background: ${v.accent}; color: ${v.onAccent}; box-shadow: 0 10px 22px -10px ${v.accent}; }
      `}</style>
    </>
  );
}
