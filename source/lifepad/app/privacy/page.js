import Link from 'next/link';
export const metadata = { title: 'Privacy and limits' };
export default function Page() {
  return <main className="text"><Link href="/">Back to the mirror</Link><h1>Privacy and limits</h1>
    <p>Your answers, bulbs, tasks, expenses and notes are saved only in this browser. LifePad has no account and no database, and nothing you type is sent to us. The company that hosts the page can see that a page was opened, as with any website.</p>
    <p>Clearing your browser data removes all of it, so download a backup now and then from Organise. “Start over” removes the mirror only.</p>
    <h2>It is not medical advice</h2><p>These are everyday habits for adults. If something hurts, stop. For a skin problem, an injury, poor sleep that goes on, or a low mood that does not lift, please see a doctor.</p>
    <h2>It never scores your looks</h2><p>The only thing counted here is what you did.</p></main>;
}
