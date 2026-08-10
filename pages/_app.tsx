import type { AppProps } from 'next/app';
import { Caveat, DM_Mono, Fraunces, Instrument_Sans } from 'next/font/google';
import '../styles/globals.css';

const display = Fraunces({
  subsets: ['latin'],
  axes: ['SOFT', 'opsz'],
  display: 'swap',
  preload: true,
  variable: '--font-display'
});

const body = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-body'
});

const hand = Caveat({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-hand'
});

const mono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  preload: false,
  variable: '--font-mono'
});

export default function App({ Component, pageProps }: AppProps) {
  const fonts = [display.variable, body.variable, hand.variable, mono.variable].join(' ');
  return (
    <div className={fonts}>
      <Component {...pageProps} />
    </div>
  );
}
