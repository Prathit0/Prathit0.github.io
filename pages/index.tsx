import Head from 'next/head';
import Link from 'next/link';
import Grain from '../components/Grain';

export default function Home() {
  return (
    <>
      <Head>
        <title>Dearly</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="description" content="Say something worth keeping." />
      </Head>

      <main
        data-theme="minimal"
        className="relative flex h-[100dvh] w-full justify-center overflow-hidden font-body"
        style={{ background: 'var(--ground)', color: 'var(--ground-ink)' }}
      >
        <div className="relative z-[2] flex h-[100dvh] w-full max-w-[430px] flex-col items-center justify-center gap-[18px] px-[30px] text-center">
          <div className="label text-ground-muted">Dearly</div>
          <h1 className="m-0 font-display text-2xl tracking-display text-ground-ink" style={{ textWrap: 'pretty' }}>
            Say something worth keeping.
          </h1>
          <p className="m-0 max-w-[300px] text-sm text-ground-muted" style={{ textWrap: 'pretty' }}>
            Make a small private thing for one person &mdash; a message, a photograph, something hidden &mdash; and send
            it as a link only they have.
          </p>
          <Link
            href="/demo"
            className="mt-3 rounded-full px-7 py-[13px] font-body text-sm font-medium"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            See a card
          </Link>
        </div>
        <Grain />
      </main>
    </>
  );
}
