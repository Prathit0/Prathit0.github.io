import Head from 'next/head';
import '../styles/globals.css';
import BottomNav from '../components/BottomNav';
import FirstVisitModal from '../components/FirstVisitModal';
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
        <a href="/about" className="mt-1 inline-block text-[11px] font-semibold text-gray-400 underline">
          About this project
        </a>
      </footer>
      <FirstVisitModal />
      <BottomNav />
    </div>
  );
}
