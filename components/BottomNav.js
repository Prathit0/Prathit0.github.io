import Link from 'next/link';
import { useRouter } from 'next/router';

const TABS = [
  { href: '/mall', label: 'Mall', emoji: '🛍️', match: '/mall', active: 'text-mall' },
  { href: '/eats', label: 'Eats', emoji: '🍽️', match: '/eats', active: 'text-eats' },
  { href: '/instant', label: 'Instant', emoji: '⚡', match: '/instant', active: 'text-instant' },
  { href: '/orders', label: 'Orders', emoji: '📦', match: '/orders', active: 'text-ink' },
  { href: '/profile', label: 'You', emoji: '👤', match: '/profile', active: 'text-ink' },
];

export default function BottomNav() {
  const router = useRouter();
  const path = router.asPath || '/';
  return (
    <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-md -translate-x-1/2 border-t border-gray-200 bg-white/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-5">
        {TABS.map(function (t) {
          const isActive = path === t.match || path.startsWith(t.match + '/');
          return (
            <Link
              key={t.href}
              href={t.href}
              className={
                'flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold ' +
                (isActive ? t.active : 'text-gray-400')
              }
            >
              <span className={'text-xl leading-none ' + (isActive ? 'maya-pop' : '')}>{t.emoji}</span>
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
