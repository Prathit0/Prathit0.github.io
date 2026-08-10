import Head from 'next/head';
import { useRouter } from 'next/router';
import CardShell from '../components/CardShell';
import { demoCard } from '../lib/demoCard';
import { resolveTheme } from '../lib/themes';

export default function Demo() {
  const router = useRouter();
  const theme = resolveTheme(router.query.theme, demoCard.theme);

  return (
    <>
      <Head>
        <title>A card for you</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <CardShell card={{ ...demoCard, theme }} theme={theme} />
    </>
  );
}
