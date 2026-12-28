import './speak.css';
import '@fontsource/martel-sans/devanagari-400.css';
import '@fontsource/martel-sans/devanagari-600.css';
import '@fontsource/martel-sans/devanagari-800.css';
import SiteNav from '../../components/SiteNav';
import { SITE } from '../../lib/tech';

const title = 'Say any English word right', description = 'Type any English word and see its sounds in Devanagari, with the loud part drawn bigger. Hear it, then say it into the mic and find out which sound went wrong. Made for Hindi speakers.';
export const metadata = { title, description, alternates: { canonical: '/speak/' }, openGraph: { type: 'website', siteName: 'NEEV', title, description, images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' } };
export default function Layout({ children }) { return <><SiteNav active="speak" colours={false} />{children}</>; }
