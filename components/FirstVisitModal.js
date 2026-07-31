import { useEffect, useState } from 'react';
import { loadData, update } from '../lib/store';

// Shown once, ever. The flag lives in localStorage under flags.seenIntro.
export default function FirstVisitModal() {
  const [open, setOpen] = useState(false);

  useEffect(function () {
    const d = loadData();
    if (!d.flags.seenIntro) setOpen(true);
  }, []);

  function dismiss() {
    update(function (d) { d.flags.seenIntro = true; return d; });
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-3 sm:items-center">
      <div className="maya-slide-up w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-gradient-to-br from-ink via-mall to-instant px-6 pb-7 pt-8 text-center text-white">
          <span className="maya-float inline-block text-5xl">🛒</span>
          <h2 className="font-display mt-3 text-3xl font-extrabold">MayaBazaar</h2>
          <p className="mt-1 text-sm text-white/85">Order everything. Nothing arrives.</p>
        </div>

        <div className="space-y-3 p-5">
          <div className="flex gap-3">
            <span className="text-xl">🛍️</span>
            <p className="text-sm leading-relaxed text-gray-700">
              Shop thousands of products, meals and groceries. Browse, cart, pay, track —
              the whole ritual.
            </p>
          </div>
          <div className="flex gap-3">
            <span className="text-xl">🚫</span>
            <p className="text-sm leading-relaxed text-gray-700">
              Nothing is ever delivered and <strong>₹0 is ever charged</strong>. Every
              product, brand and shop here is made up.
            </p>
          </div>
          <div className="flex gap-3">
            <span className="text-xl">💰</span>
            <p className="text-sm leading-relaxed text-gray-700">
              Each fake order is logged as money <strong>saved</strong>. Watch the number
              grow, then share it.
            </p>
          </div>

          <p className="rounded-xl bg-gray-50 p-3 text-[11px] leading-relaxed text-gray-500">
            A parody, not a shop. We never ask for real payment details, and everything
            stays in your browser.
          </p>

          <button
            onClick={dismiss}
            className="w-full rounded-xl bg-gradient-to-r from-mall to-instant py-3.5 font-display text-base font-extrabold text-white"
          >
            Start shopping 🛒
          </button>
        </div>
      </div>
    </div>
  );
}
