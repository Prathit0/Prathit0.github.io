import fs from 'fs';
import path from 'path';
import places from '../../data/index.json';
import Trip from '../../components/Trip';
export const metadata = { title: 'My trip', description: 'A checklist with dates, a packing list and a day plan for your trip.', robots: { index: false } };
export default function Page() { return <Trip docs={Object.fromEntries(places.map((p) => { const d = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/places', `${p.id}.json`), 'utf8')); return [p.id, { book: d.book, days: d.days, visa: d.visa, facts: d.facts }]; }))} />; }
