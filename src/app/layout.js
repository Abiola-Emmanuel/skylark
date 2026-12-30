import { Bricolage_Grotesque, Public_Sans, Source_Serif_4 } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  // Big headings use the tighter letter shapes made for big sizes.
  axes: ["opsz"],
});

// Only for the logo words.
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
});

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
});

// Vercel sets this to the live address, so a new domain needs no change here.
const liveAddress = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata = {
  metadataBase: liveAddress ? new URL(`https://${liveAddress}`) : undefined,
  title: { default: "Skylark College", template: "%s | Skylark College" },
  description:
    "Skylark College is a co-educational secondary school offering quality education from JSS1 to SS3 in a safe, supportive environment.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${sourceSerif.variable} ${publicSans.variable} antialiased`}
    >
      <body className="flex min-h-dvh flex-col bg-white font-sans text-ink">
        <a
          href="#main"
          className="sr-only z-20 rounded-control bg-white px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
