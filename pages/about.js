import Link from 'next/link';
import { APP_NAME, TAGLINE, DISCLAIMER } from '../lib/copy';

export default function About() {
  return (
    <div>
      <header className="bg-gradient-to-br from-ink via-mall to-instant px-5 pb-8 pt-6 text-white">
        <Link href="/profile" className="inline-block rounded-xl bg-white/15 px-3 py-2 text-xs font-bold">←</Link>
        <h1 className="font-display mt-4 text-3xl font-extrabold">{APP_NAME}</h1>
        <p className="mt-1 text-sm text-white/80">{TAGLINE}</p>
      </header>

      <div className="space-y-3 p-3">
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-display text-base font-extrabold">What is a "dopamine site"?</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            The idea started in South Korea, where people began building and sharing
            fake shopping sites — places where you can browse, fill a cart, "pay",
            and watch an order track its way to you, except nothing is ever bought
            and nothing ever ships. You get the ritual and the little hit of
            anticipation that comes with it, without the parcel or the bill.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            MayaBazaar is that idea, built for India. <em>Maya</em> means illusion.
            The entire shop is one.
          </p>
        </section>

        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-display text-base font-extrabold">How it works</h2>
          <ul className="mt-2 space-y-2 text-sm leading-relaxed text-gray-600">
            <li>🛍️ Browse over 6,000 products, 150 restaurants and 1,000 grocery items — all invented.</li>
            <li>🛒 Add to cart, apply any coupon code you like (they all work), and check out.</li>
            <li>💜 Pay on MayaPay with any four digits. ₹0 is charged. There is no bank.</li>
            <li>🛵 Watch a rider move across a real street map toward your address. He is not coming.</li>
            <li>💰 When the order "arrives" at Nowhere, its total is logged as money you saved.</li>
          </ul>
        </section>

        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-display text-base font-extrabold">Why the savings counter matters</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Late-night scrolling and one-tap ordering are designed to be hard to
            resist. MayaBazaar is a pattern-breaker: it gives the impulse somewhere
            harmless to land, and turns the money you did not spend into a number
            you can watch grow — and share.
          </p>
        </section>

        <section className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
          <h2 className="font-display text-base font-extrabold text-amber-900">Please read</h2>
          <p className="mt-2 text-sm leading-relaxed text-amber-900">
            This is a toy and a joke, not medical advice and not a treatment for
            anything. If compulsive spending is genuinely affecting your finances,
            your relationships, or your peace of mind, that deserves real support —
            please talk to a qualified mental-health professional or a financial
            counsellor.
          </p>
        </section>

        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-display text-base font-extrabold">The fine print</h2>
          <ul className="mt-2 space-y-2 text-sm leading-relaxed text-gray-600">
            <li>Every brand, restaurant, product and review here is invented. Any resemblance to a real brand is coincidental, and none of them are affiliated with us.</li>
            <li>We never ask for a real UPI ID, card number, phone number or OTP. We never take a payment, because there is nothing to pay for.</li>
            <li>Everything you do is stored only in your own browser. There is no server and no account. Clearing your browser data erases it all.</li>
            <li>Product photography is licensed stock imagery. Map data © OpenStreetMap contributors.</li>
          </ul>
        </section>

        <p className="px-3 pb-4 text-center text-[11px] leading-relaxed text-gray-400">{DISCLAIMER}</p>
      </div>
    </div>
  );
}
