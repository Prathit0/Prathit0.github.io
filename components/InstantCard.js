import { useState } from 'react';
import ProductImg from './ProductImg';
import { inr } from '../lib/catalog';
import { addToCart, setQty, cartQty, useMaya } from '../lib/store';

// Maya Instant compact tile: photo, name, price/MRP, ADD ↔ qty stepper.
export default function InstantCard({ item }) {
  const data = useMaya();
  const [popped, setPopped] = useState(false);

  const snapshot = {
    id: 'i-' + item.id,
    name: item.name,
    price: item.price,
    mrp: item.mrp,
    emoji: item.emoji,
    subj: item.subj,
    imgSeed: item.imgSeed,
    grad: item.grad,
    mode: 'instant',
    meta: item.aisleName,
  };
  const inCartQty = cartQty(data, 'instant', snapshot.id);

  function onAdd() {
    addToCart('instant', snapshot);
    setPopped(true);
    setTimeout(function () { setPopped(false); }, 350);
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-sm">
      <ProductImg
        subj={item.subj}
        imgSeed={item.imgSeed}
        emoji={item.emoji}
        grad={item.grad}
        alt={item.name}
        className="aspect-square w-full rounded-xl"
        emojiSize="text-4xl"
      />
      <p className="mt-1.5 text-[10px] text-gray-400">⚡ 11 min*</p>
      <p className="clamp-2 text-xs font-medium leading-snug">{item.name}</p>
      <div className="mt-auto flex items-end justify-between pt-1.5">
        <div>
          <p className="font-display text-sm font-bold">{inr(item.price)}</p>
          {item.off > 0 && (
            <p className="text-[10px] text-gray-400 line-through">{inr(item.mrp)}</p>
          )}
        </div>
        {inCartQty === 0 ? (
          <button
            onClick={onAdd}
            className={
              'rounded-lg border border-instant bg-white px-3 py-1.5 text-xs font-extrabold uppercase text-instant ' +
              (popped ? 'maya-pop' : '')
            }
          >
            Add
          </button>
        ) : (
          <div className="flex items-center gap-1.5 rounded-lg bg-instant px-1.5 py-1 text-white">
            <button className="px-1 text-sm font-bold" onClick={function () { setQty('instant', snapshot.id, inCartQty - 1); }}>−</button>
            <span className="text-xs font-bold">{inCartQty}</span>
            <button className="px-1 text-sm font-bold" onClick={function () { setQty('instant', snapshot.id, inCartQty + 1); }}>+</button>
          </div>
        )}
      </div>
    </div>
  );
}
