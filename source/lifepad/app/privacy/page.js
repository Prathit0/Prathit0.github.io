import Link from 'next/link';
export const metadata = { title: 'Privacy and limits' };
export default function Page() {
  return <main className="text"><Link href="/">Back to LifePad</Link><h1>Privacy and limits</h1>
    <p>Your tasks, payments and notes are saved only in this browser. LifePad has no account and no database, and it sends nothing you type to us. The company that hosts the page can see that a page was opened, as with any website.</p>
    <p>Two things leave your phone, and only when you tap them. “Speak” uses your browser's speech service, which may send your voice to Google or Apple. “Alert” opens Google Calendar with that one task filled in.</p>
    <p>LifePad will not keep one-time codes, PINs or full card numbers. When you paste a bank message it keeps the amount, the date, the shop and the last six digits of the reference, so the same message is not counted twice. It does not keep the account number.</p>
    <p>What is saved is not locked with a password. Anyone who can open this browser on your phone can read it, so use your phone's lock. Clearing browser data removes everything; download a backup from All now and then.</p>
    <h2>It is not medical advice</h2><p>The small daily things are everyday habits for adults. If something hurts, stop. For a skin problem, an injury, poor sleep that goes on, or a low mood that does not lift, please see a doctor.</p>
    <h2>It never scores your looks</h2><p>The only thing counted here is what you did.</p></main>;
}
