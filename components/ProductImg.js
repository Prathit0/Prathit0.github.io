import { useState } from 'react';

// Real product photos with zero API keys and zero cost:
// LoremFlickr serves real CC-licensed photos by keyword, and `?lock=<seed>`
// pins ONE specific photo to that seed — so product #2341 shows the same
// photo for everyone, forever (same determinism as the catalog RNG).
// The emoji-on-gradient tile paints instantly underneath and doubles as the
// offline / load-failure fallback, so a broken image is never visible.

export default function ProductImg({ kw, imgSeed, emoji, grad, alt, className, emojiSize }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const src =
    'https://loremflickr.com/400/400/' +
    encodeURIComponent(kw || 'product') +
    '?lock=' +
    (imgSeed || 1);

  return (
    <div
      className={'relative overflow-hidden ' + (className || '')}
      style={{ background: grad }}
    >
      <span
        className={
          'absolute inset-0 flex items-center justify-center ' + (emojiSize || 'text-4xl')
        }
        aria-hidden="true"
      >
        {emoji}
      </span>
      {!failed && (
        <img
          src={src}
          alt={alt || ''}
          loading="lazy"
          onLoad={function () { setLoaded(true); }}
          onError={function () { setFailed(true); }}
          className={
            'maya-img absolute inset-0 h-full w-full object-cover ' + (loaded ? 'loaded' : '')
          }
        />
      )}
    </div>
  );
}
