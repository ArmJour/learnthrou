import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Atkinson_Hyperlegible_Next, Caveat, Shantell_Sans } from "next/font/google";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  weight: ["400", "700", "800"],
  variable: "--font-atkinson",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

// Headings and stickers: a marker hand designed to stay readable.
const shantell = Shantell_Sans({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-shantell",
  display: "swap",
});

export const metadata: Metadata = {
  title: "learnthrou",
  description: "Lessons and quizzes for Grade 10 English.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5f7fc",
};

// Applies the saved large text choice (FR-28) before the first paint.
const largeTextScript = `try{if(localStorage.getItem("learnthrou:large-text")==="1")document.documentElement.classList.add("large-text")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The large text script may add a class before React hydrates.
    <html lang="en" className={`${atkinson.variable} ${caveat.variable} ${shantell.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh font-sans antialiased">
        <Script id="large-text" strategy="beforeInteractive">
          {largeTextScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
