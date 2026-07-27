import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { loadData } from '../lib/store';
import { APP_NAME, TAGLINE } from '../lib/copy';

// Mode switcher home: redirects to the last-used mode (default: mall).
export default function Home() {
  const router = useRouter();
  useEffect(function () {
    const d = loadData();
    const mode = ['mall', 'eats', 'instant'].indexOf(d.lastMode) >= 0 ? d.lastMode : 'mall';
    router.replace('/' + mode);
  }, [router]);

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center bg-gradient-to-br from-mall-deep to-mall px-8 text-center text-white">
      <span className="maya-float text-6xl">🛒</span>
      <h1 className="font-display mt-4 text-4xl font-extrabold">{APP_NAME}</h1>
      <p className="mt-2 text-sm text-white/80">{TAGLINE}</p>
      <p className="mt-8 text-xs text-white/50">Maya load ho rahi hai…</p>
    </div>
  );
}
