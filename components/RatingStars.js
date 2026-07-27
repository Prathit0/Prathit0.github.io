// Compact rating pill, the quick-commerce genre standard: ★ 4.3 (1.2k)

import { fmtCount } from '../lib/catalog';

export default function RatingStars({ rating, count, dark }) {
  const good = rating >= 4.0;
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <span
        className={
          'inline-flex items-center gap-0.5 rounded px-1 py-0.5 font-semibold text-white ' +
          (good ? 'bg-green-700' : 'bg-amber-600')
        }
      >
        ★ {rating.toFixed(1)}
      </span>
      {count != null && (
        <span className={dark ? 'text-white/70' : 'text-gray-500'}>({fmtCount(count)})</span>
      )}
    </span>
  );
}
