import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="theme-color" content="#1E1B4B" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icon.svg" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="MayaBazaar" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="MayaBazaar" />
        <meta property="og:title" content="MayaBazaar — Order everything. Nothing arrives." />
        <meta
          property="og:description"
          content="India's first dopamine site. Browse, cart, pay and track — then save every rupee, because nothing is ever delivered."
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="MayaBazaar — Order everything. Nothing arrives." />
        <meta
          name="twitter:description"
          content="A parody shopping app where every fake order counts as money saved."
        />
        <meta
          name="description"
          content="MayaBazaar — India's first dopamine site. Order everything. Nothing arrives. Every fake order is money saved."
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script src="https://cdn.tailwindcss.com"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.tailwind = window.tailwind || {};
              window.tailwind.config = {
                theme: {
                  extend: {
                    fontFamily: {
                      display: ['Outfit', 'sans-serif'],
                      body: ['Inter', 'sans-serif'],
                    },
                    colors: {
                      ink: '#141024',
                      mall: { DEFAULT: '#312E81', deep: '#1E1B4B', accent: '#F59E0B' },
                      eats: { DEFAULT: '#D63A3A', deep: '#7F1D1D', cream: '#FFF6EC' },
                      instant: { DEFAULT: '#7C3AED', deep: '#4C1D95', acid: '#E7F53E' },
                    },
                  },
                },
              };
            `,
          }}
        />
      </Head>
      <body className="font-body bg-gray-50 text-ink antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
