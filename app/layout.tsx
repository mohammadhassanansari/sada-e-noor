import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Noto_Nastaliq_Urdu, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

// Agar aapke paas public/fonts/JameelNooriNastaleeq.ttf file hai,
// toh neeche localFont ko uncomment karke `--font-urdu` mein use kar sakte hain:
// import localFont from "next/font/local";
// const jameelNoori = localFont({
//   src: "../public/fonts/JameelNooriNastaleeq.ttf",
//   variable: "--font-urdu",
//   display: "swap",
//   weight: "400",
// });

const notoNastaliqUrdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-urdu",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hindi",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sada-e-Noor — Digital Echo Pedal",
  description: "Live mic & audio echo pedal with custom EQ and presets",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${inter.variable} ${jetbrainsMono.variable} ${notoNastaliqUrdu.variable} ${notoDevanagari.variable}`}
    >
      <body className="antialiased overflow-x-hidden selection:bg-amber-400 selection:text-zinc-950">
        {children}
      </body>
    </html>
  );
}