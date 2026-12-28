import './tech.css';
import SiteNav from '../../components/SiteNav';
import { SITE } from '../../lib/tech';

const title = 'How things work', description = '69 technologies explained in plain language, from the fan above you to the satellite above that. Three depths for each one.';
export const metadata = { title, description, openGraph: { type: 'website', siteName: 'NEEV', title, description, images: [SITE + '/share.png'] }, twitter: { card: 'summary_large_image' } };
export default function Layout({ children }) {
  return (<>
    <a className="skip" href="#main">Skip to the content</a>
    <div className="navwrap"><SiteNav active="tech" colours={false} /></div>
    <main id="main">{children}</main>
    <footer className="foot"><p>Written with the help of AI. If something looks wrong, check it against a second source before you rely on it.</p></footer>
  </>);
}
