import { Html, Head, Main, NextScript } from 'next/document'

const base = '/neev'
const about = '162 short chapters for Class 6 to grown-ups, each one a brick in your wall. Plus 69 technologies explained, a brain gym and 13 games. Free, no account.'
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
        <meta property="og:image" content="https://prathit0.github.io/neev/share.png" />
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
