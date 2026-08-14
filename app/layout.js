export const metadata = {
  title: "Ucharan Helper — English Pronunciation Trainer",
  description:
    "Learn to pronounce any English word correctly. IPA, syllables, stress and Hindi Devanagari for every word, step-by-step instructions for your mouth, and a microphone check that tells you exactly which sound came out wrong. Built for Indian learners. Works offline.",
  keywords:
    "english pronunciation, pronunciation checker, IPA, hindi pronunciation, ucharan, how to pronounce, indian english accent, word stress, schwa, minimal pairs, speech practice",
  manifest: "/manifest.json",
  openGraph: {
    title: "Ucharan Helper — English Pronunciation Trainer",
    description:
      "Real phonetics for every word, plus a microphone check that names the exact sound you got wrong and how to fix it.",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d0f16",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;750&family=Noto+Sans+Devanagari:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body>{children}</body>
    </html>
  );
}
