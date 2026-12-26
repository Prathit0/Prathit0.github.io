import Link from 'next/link';
export default function NotFound() { return <div className="phead"><h1>That page isn't here</h1><p className="sub"><a href="/neev/">See the wall</a><Link href="/tech#topics">See all technologies</Link></p></div>; }
