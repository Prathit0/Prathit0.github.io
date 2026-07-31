import { useState } from 'react';
import ProductImg from './ProductImg';
import RatingStars from './RatingStars';
import { inr } from '../lib/catalog';
import { addToCart, setQty, cartQty, useMaya } from '../lib/store';
import { MISC } from '../lib/copy';

// Maya Eats dish row: veg/non-veg mark + details on the left,
// photo with overlapping ADD button on the right (food-delivery genre).
export default function DishCard({ dish, restaurantName }) {
  const data = useMaya();
  const qty = cartQty(data, 'eats', dish.id);
  const [popped, setPopped] = useState(false);

  const snapshot = {
    id: dish.id,
    name: dish.name,
    price: dish.price,
    mrp: dish.price,
    emoji: dish.emoji,
    subj: dish.subj,
    imgSeed: dish.imgSeed,
    grad: dish.grad,
    mode: 'eats',
    meta: restaurantName,
  };

  function onAdd() {
    addToCart('eats', snapshot);
    setPopped(true);
    setTimeout(function () { setPopped(false); }, 350);
  }

  return (
    <div className="flex items-start justify-between gap-3 border-b border-dashed border-gray-200 py-4">
      <div className="min-w-0 flex-1">
        <span
          className={
            'inline-flex h-4 w-4 items-center justify-center border ' +
            (dish.veg ? 'border-green-600' : 'border-red-600')
          }
          title={dish.veg ? 'Veg' : 'Non-veg'}
        >
          <span className={'h-2 w-2 rounded-full ' + (dish.veg ? 'bg-green-600' : 'bg-red-600')} />
        </span>
        {dish.bestseller && (
          <span className="ml-1.5 text-[10px] font-bold text-amber-600">★ {MISC.bestseller}</span>
        )}
        <p className="mt-1 font-display text-sm font-bold leading-snug">{dish.name}</p>
        <p className="font-display text-sm font-semibold text-gray-800">{inr(dish.price)}</p>
        <div className="mt-1">
          <RatingStars rating={dish.rating} count={dish.ratings} />
        </div>
        <p className="clamp-2 mt-1 text-xs leading-snug text-gray-500">{dish.desc}</p>
      </div>
      <div className="relative w-28 flex-shrink-0">
        <ProductImg
          subj={dish.subj}
          imgSeed={dish.imgSeed}
          emoji={dish.emoji}
          grad={dish.grad}
          alt={dish.name}
          className="aspect-square w-28 rounded-2xl"
          emojiSize="text-4xl"
        />
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
          {qty === 0 ? (
            <button
              onClick={onAdd}
              className={
                'rounded-lg border border-eats bg-white px-5 py-1.5 text-xs font-extrabold uppercase text-eats shadow-md ' +
                (popped ? 'maya-pop' : '')
              }
            >
              Add
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg bg-eats px-2 py-1 text-white shadow-md">
              <button className="px-1 text-sm font-bold" onClick={function () { setQty('eats', dish.id, qty - 1); }}>−</button>
              <span className="text-xs font-bold">{qty}</span>
              <button className="px-1 text-sm font-bold" onClick={function () { setQty('eats', dish.id, qty + 1); }}>+</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
