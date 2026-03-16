import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "日本Go! — Learn Japanese for Indians | JLPT N3 in 6 Months",
  description:
    "Free Japanese learning app for Hindi & English speakers. Learn Hiragana, Katakana, Vocabulary, Grammar with pronunciation — from zero to JLPT N3 in 6 months. भारतीयों के लिए जापानी सीखने का ऐप।",
  keywords: [
    "learn japanese",
    "japanese for indians",
    "JLPT N3",
    "hiragana",
    "katakana",
    "japanese hindi",
    "nihongo",
    "जापानी सीखें",
  ],
  openGraph: {
    title: "日本Go! — Learn Japanese | Zero to N3 for Indians",
    description:
      "Free Japanese learning platform with Hindi explanations, pronunciation audio, and a 6-month study plan.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          background: "#0c0c14",
          color: "#fff",
          fontFamily:
            "'Noto Sans JP', 'Noto Sans Devanagari', system-ui, -apple-system, sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
