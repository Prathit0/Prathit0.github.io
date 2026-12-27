import Rooms from '../../components/Rooms';
import Split from '../../components/Split';
export const metadata = { title: 'Split the bill', description: 'Type “pizza 1200”, tap who paid, and see the fewest payments that settle everything, each with a UPI code to scan. No account, works without a network.', alternates: { canonical: '/split/' } };
export default function Page() { return <><Rooms at="split" /><Split /></>; }
