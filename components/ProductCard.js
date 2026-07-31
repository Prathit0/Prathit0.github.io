import { useState } from 'react';
import Link from 'next/link';
import ProductImg from './ProductImg';
import RatingStars from './RatingStars';
import { inr } from '../lib/catalog';
import { addToCart, toggleWishlist, isWishlisted, useMaya } from '../lib/store';

// Maya Mall product tile: photo, wishlist heart, discount badge,
// brand + name, rating pill, price row, add-to-cart.
export default function ProductCard({ p }) {
  const data = useMaya();
  const [popped, setPopped] = useState(false);
  const wished = isWishlisted(data, 'm-' + p.id);

  const snapshot = {
    id: 'm-' + p.id,
    name: p.name,
    price: p.price,
    mrp: p.mrp,
    emoji: p.emoji,
    subj: p.subj,
    imgSeed: p.imgSeed,
    grad: p.grad,
    mode: 'mall',
    meta: p.catName,
  };

  function onAdd() {
    addToCart('mall', snapshot);
    setPopped(true);
    setTimeout(function () { setPopped(false); }, 350);
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <Link href={'/mall/product/' + p.id} className="relative block">
        <ProductImg
          subj={p.subj}
          imgSeed={p.imgSeed}
          emoji={p.emoji}
          grad={p.grad}
          alt={p.name}
          className="aspect-square w-full"
          emojiSize="text-5xl"
        />
        <span className="absolute left-2 top-2 rounded-md bg-mall-accent px-1.5 py-0.5 text-[10px] font-bold text-white">
          {p.off}% OFF
        </span>
        <button
          aria-label="Wishlist"
          onClick={function (e) {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(snapshot);
          }}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-sm shadow"
        >
          {wished ? '❤️' : '🤍'}
        </button>
        {p.tag && (
          <span className="absolute bottom-2 left-2 rounded-md bg-ink/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {p.tag}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <Link href={'/mall/product/' + p.id} className="block">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{p.brand}</p>
          <p className="clamp-2 text-xs font-medium leading-snug">{p.name}</p>
        </Link>
        <RatingStars rating={p.rating} count={p.ratings} />
        <div className="mt-auto flex items-baseline gap-1.5 pt-1">
          <span className="font-display text-sm font-bold">{inr(p.price)}</span>
          <span className="text-[10px] text-gray-400 line-through">{inr(p.mrp)}</span>
        </div>
        <button
          onClick={onAdd}
          className={
            'mt-1 rounded-xl bg-mall py-2 text-xs font-bold text-white active:bg-mall-deep ' +
            (popped ? 'maya-pop' : '')
          }
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
