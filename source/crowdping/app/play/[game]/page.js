import Link from 'next/link';
import Game from '../../../components/Games';
import { PLAY } from '../../../components/House';
export const dynamicParams = false;
export const generateStaticParams = () => PLAY.map(g => ({ game: g.id }));
const find = async p => PLAY.find(g => g.id === p) ;
export async function generateMetadata({ params }) { const id = (await params).game, g = await find(id); return { title: g.name, description: `Play ${g.name.toLowerCase()} on one phone. ${g.need} players, free, no sign-up.`, alternates: { canonical: `/play/${id}/` } }; }
export default async function Page({ params }) {
  const id = (await params).game, g = await find(id);
  return <main className="play" style={{ '--c': g.c }}><header><Link href="/play">All games</Link><b>{g.name}</b></header><Game id={id} /></main>;
}
