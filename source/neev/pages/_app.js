import '@fontsource/rozha-one/latin-400.css'
import '@fontsource-variable/public-sans'
import '../styles/globals.css'
import '../styles/nav.css'
import '../styles/today.css'
import '../styles/sheets.css'
import Head from 'next/head'

const title = 'NEEV: find the brick you are missing'
export default function MyApp({ Component, pageProps, router }) {
  return (
    <>
      <Head>
        <title key="t">{title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta property="og:title" content={title} />
        <link key="home" rel="canonical" href={process.env.NEXT_PUBLIC_SITE + (router.pathname === '/' ? '/' : `${router.pathname}/`)} />
      </Head>
      <Component {...pageProps} />
    </>
  )
}
