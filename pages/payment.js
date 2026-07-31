import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useMaya } from '../lib/store';
import { billFor, createOrder } from '../lib/orders';
import { inr } from '../lib/catalog';

// MayaPay UPI — a fully fake payment screen.
// NEVER asks for a real UPI ID, card number, or any real payment detail.
// The PIN pad accepts any 4 digits. ₹0 is charged, always.

const SPIN_LINES = [
  'Contacting your bank… (there is no bank)',
  'Verifying PIN… (every PIN is correct)',
  'Counting your money… (found ₹0)',
  'Payment successful* (*nothing happened)',
];

export default function Payment() {
  const router = useRouter();
  const data = useMaya();
  const [mode, setMode] = useState('mall');
  const [addrId, setAddrId] = useState('home');
  const [pin, setPin] = useState('');
  const [phase, setPhase] = useState('pin'); // pin | processing
  const [lineIdx, setLineIdx] = useState(0);
  const placedRef = useRef(false);
  const frozenTotalRef = useRef(null);
  // Keep SSR and the first client render identical (see checkout.js).
  const [mounted, setMounted] = useState(false);

  useEffect(function () { setMounted(true); }, []);

  useEffect(function () {
    if (!router.isReady) return;
    const m = router.query.mode;
    if (m === 'mall' || m === 'eats' || m === 'instant') setMode(m);
    if (typeof router.query.addr === 'string') setAddrId(router.query.addr);
  }, [router.isReady, router.query.mode, router.query.addr]);

  const cart = data.carts[mode] || [];
  const coupon = (data.coupons && data.coupons[mode]) || '';
  const bill = billFor(cart, coupon);

  // Processing theater: cycle the spinner lines, then place the order.
  useEffect(function () {
    if (phase !== 'processing') return;
    if (lineIdx < SPIN_LINES.length - 1) {
      const t = setTimeout(function () { setLineIdx(lineIdx + 1); }, 1100);
      return function () { clearTimeout(t); };
    }
    if (placedRef.current) return;
    placedRef.current = true;
    const address =
      data.addresses.find(function (a) { return a.id === addrId; }) || data.addresses[0] || null;
    const order = createOrder(mode, cart, address, coupon);
    const t = setTimeout(function () {
      router.replace('/tracking/' + order.id);
    }, 900);
    return function () { clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, lineIdx]);

  function press(d) {
    if (phase !== 'pin') return;
    const next = (pin + d).slice(0, 4);
    setPin(next);
    if (next.length === 4) {
      frozenTotalRef.current = bill.total;
      setTimeout(function () { setPhase('processing'); }, 250);
    }
  }

  if (mounted && cart.length === 0 && phase === 'pin') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-8 text-center">
        <span className="text-5xl">💸</span>
        <p className="font-display mt-3 text-lg font-bold">There is nothing here to pay for</p>
        <Link href={'/' + mode} className="mt-5 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-ink to-mall-deep text-white">
      <header className="flex items-center justify-between px-4 py-4">
        {phase === 'pin' ? (
          <Link href={'/checkout?mode=' + mode} className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold">←</Link>
        ) : (
          <span className="px-3 py-2 text-xs text-white/40">Processing…</span>
        )}
        <p className="font-display text-lg font-extrabold">💜 MayaPay UPI</p>
        <span className="w-10" />
      </header>

      <div className="mx-4 rounded-2xl bg-white/10 p-4 text-center">
        <p className="text-xs text-white/60">Paying MayaBazaar ({mode})</p>
        <p className="font-display mt-1 text-4xl font-extrabold">
          {inr(frozenTotalRef.current != null ? frozenTotalRef.current : bill.total)}
        </p>
        <p className="mt-1 text-xs text-white/60">
          From: <span className="font-mono font-bold text-white/90">you@mayapay</span>
        </p>
      </div>

      <p className="mx-4 mt-3 rounded-xl bg-instant-acid/20 px-3 py-2 text-center text-[11px] font-bold text-instant-acid">
        Pretend payment. ₹0 will be charged.
      </p>

      {phase === 'pin' ? (
        <div className="mt-6 flex flex-1 flex-col items-center px-8 pb-8">
          <p className="text-sm font-semibold text-white/80">Enter any 4 digits</p>
          <div className="mt-3 flex gap-3">
            {[0, 1, 2, 3].map(function (i) {
              return (
                <span
                  key={i}
                  className={
                    'h-4 w-4 rounded-full border-2 ' +
                    (pin.length > i ? 'border-instant-acid bg-instant-acid' : 'border-white/40')
                  }
                />
              );
            })}
          </div>
          <div className="mt-6 grid w-full max-w-[260px] grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(function (d, i) {
              if (d === '') return <span key={i} />;
              return (
                <button
                  key={i}
                  onClick={function () {
                    if (d === '⌫') setPin(pin.slice(0, -1));
                    else press(d);
                  }}
                  className="rounded-2xl bg-white/10 py-4 font-display text-xl font-bold active:bg-white/25"
                >
                  {d}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-[11px] text-white/40">Truly, any 4 digits. We do not check.</p>
        </div>
      ) : (
        <div className="mt-10 flex flex-1 flex-col items-center px-8">
          <span className="maya-spin inline-block h-12 w-12 rounded-full border-4 border-white/20 border-t-instant-acid" />
          <p className="font-display mt-6 text-center text-sm font-bold text-white/90">{SPIN_LINES[lineIdx]}</p>
          <p className="mt-2 text-[11px] text-white/40">MayaPay secure gateway (secure from real money)</p>
        </div>
      )}
    </div>
  );
}
