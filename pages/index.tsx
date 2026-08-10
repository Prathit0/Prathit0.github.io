import Head from 'next/head';
import Link from 'next/link';

function Corners() {
  return (<><i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" /></>);
}

const SPECS = [
  { k: 'Sheets', v: 'Six' },
  { k: 'Comes out as', v: 'One file' },
  { k: 'Audience', v: 'One person' }
];

export default function Home() {
  return (
    <>
      <Head>
        <title>Dearly</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="description" content="Say something worth keeping." />
      </Head>

      <main className="shell">
        <div className="grid" aria-hidden="true" />

        <div className="col">
          <div className="top">
            <span className="brand">DEARLY</span>
            <span className="rule" />
            <span className="kick">Personal dispatch</span>
          </div>

          <div className="blueprint hero">
            <Corners />
            <h1>Say something worth keeping.</h1>
            <p>
              Draw up a small private document for exactly one person &mdash; a message, one
              photograph, something withheld until they rub it clear &mdash; and hand them the
              whole thing as one small file.
            </p>
            <div className="row">
              <Link href="/make" className="btn btn-primary blueprint">
                <Corners />Draw up a card
              </Link>
            </div>
          </div>

          <div className="specs">
            {SPECS.map((s) => (
              <div key={s.k} className="spec">
                <span className="kick">{s.k}</span>
                <b>{s.v}</b>
              </div>
            ))}
          </div>
        </div>
      </main>

      <style jsx>{`
        .shell { position: relative; height: 100dvh; display: flex; align-items: center; justify-content: center; padding: 24px; overflow: hidden; }
        .grid { position: absolute; inset: 0; z-index: 0; pointer-events: none; opacity: .5;
          background-image: linear-gradient(var(--color-divider) 1px, transparent 1px),
                            linear-gradient(90deg, var(--color-divider) 1px, transparent 1px);
          background-size: 68px 68px; }
        .col { position: relative; z-index: 2; width: 100%; max-width: 620px; display: flex; flex-direction: column; gap: 28px; }
        .top { display: flex; align-items: baseline; gap: 12px; }
        .brand { font-family: var(--font-heading); font-weight: 600; font-size: 19px; letter-spacing: .02em; }
        .rule { flex: 1; height: 1px; background: var(--color-divider); }
        .kick { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--color-kicker); }
        .hero { padding: 34px 30px 30px; display: flex; flex-direction: column; gap: 18px; }
        .hero h1 { margin: 0; font-size: 46px; line-height: 1.04; letter-spacing: -.02em; text-wrap: balance; }
        .hero p { margin: 0; max-width: 44ch; font-size: 15px; line-height: 1.6;
          color: color-mix(in srgb, var(--color-text) 60%, transparent); text-wrap: pretty; }
        .row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px; }
        .specs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: var(--color-divider); }
        .spec { background: var(--color-bg); padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; }
        .spec b { font-family: var(--font-heading); font-weight: 600; font-size: 16px; }
        @media (max-width: 520px) {
          .hero h1 { font-size: 34px; }
          .specs { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}
