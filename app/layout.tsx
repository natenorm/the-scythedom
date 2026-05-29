import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const display = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Scythedom — Trials of Conscience",
  description:
    "Moral dilemmas drawn from the world of the Arc of a Scythe. Take a stance on the weight of life and death, and meet the argument for the other side.",
};

const isDev = process.env.NODE_ENV !== "production";

function ScytheMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M10 27 V7" />
      <path d="M6.5 13 H13.5" />
      <path d="M10 7 C 19 5 27 10 27.5 21 C 21 14.5 14.5 13.5 10 14.5" />
    </svg>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-5 py-7 sm:px-8">
          <header className="mb-2 flex items-center justify-between">
            <Link href="/" className="group flex items-center gap-3">
              <ScytheMark className="h-7 w-7 text-gold transition group-hover:text-gold-light" />
              <span className="font-serif text-lg font-bold uppercase tracking-[0.2em] text-parchment">
                The Scythedom
              </span>
            </Link>
            <nav className="flex items-center gap-5 text-sm text-mist">
              <Link href="/" className="transition hover:text-gold">
                Dilemmas
              </Link>
              {isDev && (
                <Link href="/author" className="transition hover:text-gold">
                  Author
                </Link>
              )}
            </nav>
          </header>
          <div className="rule-gold mb-9" />

          <main className="flex-1">{children}</main>

          <div className="rule-gold mt-16" />
          <footer className="pt-5 text-center text-xs leading-relaxed text-mist">
            Inspired by the Arc of a Scythe by Neal Shusterman.
            <br />A study in the complexity of moral judgment, where no answer is
            without its cost.
          </footer>
        </div>
      </body>
    </html>
  );
}
