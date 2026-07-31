import { useState } from 'react';
import { photoUrl } from '../lib/images';

// Real product photography from a hand-verified library (lib/images.js).
// The photo for an item is chosen deterministically from its subject pool by
// seed, so a product always looks the same for everyone. An emoji-on-gradient
// tile paints instantly underneath and doubles as the offline / load-failure
// fallback, so a broken image is never visible.

export default function ProductImg({ subj, imgSeed, emoji, grad, alt, className, emojiSize, width }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const src = photoUrl(subj, imgSeed || 1, width || 400);

  return (
    <div className={'relative overflow-hidden ' + (className || '')} style={{ background: grad }}>
      <span
        className={'absolute inset-0 flex items-center justify-center ' + (emojiSize || 'text-4xl')}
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
          className={'maya-img absolute inset-0 h-full w-full object-cover ' + (loaded ? 'loaded' : '')}
        />
      )}
    </div>
  );
}
