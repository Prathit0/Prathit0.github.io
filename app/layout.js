export const metadata = {
  title: "House Party Fun — Games, Dares, Laughs & Unforgettable Moments",
  description:
    "The ultimate house party games destination. 80+ games for Family & Friends and 18+ parties. Free scoreboard, timer, team creator, truth-or-dare cards, and party hacks.",
  keywords:
    "house party games, party games, family games, adult party games, truth or dare, charades, trivia, drinking games, party ideas, icebreaker games",
  openGraph: {
    title: "House Party Fun",
    description:
      "Games, dares, laughs, and unforgettable party moments. 80+ games with a built-in party toolkit.",
    type: "website",
    locale: "en_US",
    siteName: "House Party Fun",
  },
  twitter: {
    card: "summary_large_image",
    title: "House Party Fun",
    description: "The ultimate house party games destination. 80+ games, toolkit & party hacks.",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
  themeColor: "#7c3aed",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#7c3aed",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
