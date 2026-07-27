import Head from 'next/head';
import '../styles/globals.css';
import BottomNav from '../components/BottomNav';
import { APP_NAME, TAGLINE, DISCLAIMER } from '../lib/copy';

export default function App({ Component, pageProps }) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-gray-50 shadow-2xl">
      <Head>
        <title>{APP_NAME + ' — ' + TAGLINE}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      <Component {...pageProps} />
      <footer className="px-6 pb-32 pt-8 text-center">
        <p className="text-[11px] leading-relaxed text-gray-400">{DISCLAIMER}</p>
      </footer>
      <BottomNav />
    </div>
  );
}
