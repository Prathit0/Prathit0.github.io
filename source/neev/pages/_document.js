import { Html, Head, Main, NextScript } from 'next/document'

const base = process.env.NEXT_PUBLIC_BASE
const about = 'Find the gap a few classes back that makes today hard, then fill it with five questions a day. Also 162 chapters, English pronunciation, worksheets for teachers, brain games and 69 technologies explained. Free, no account.'
// Runs before the first paint so a saved colour theme never flashes.
const early = `try{var t=localStorage.getItem('neev_theme');if(t&&t!=='classic')document.documentElement.dataset.theme=t}catch(e){}`
export default function Document() {
  return (
    <Html lang="en-IN">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: early }} />
        <meta name="theme-color" content="#1c4b9c" />
        <meta name="description" content={about} />
        <meta property="og:type" content="website" />
        <meta property="og:description" content={about} />
        <meta property="og:image" content={`${process.env.NEXT_PUBLIC_SITE}/share.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="manifest" href={`${base}/manifest.json`} />
        <link rel="icon" href={`${base}/icon.svg`} type="image/svg+xml" />
        <link rel="apple-touch-icon" href={`${base}/icon-192.png`} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
