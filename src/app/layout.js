import { Frank_Ruhl_Libre, Public_Sans } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import "./globals.css";

const frankRuhlLibre = Frank_Ruhl_Libre({
  variable: "--font-frank-ruhl-libre",
  subsets: ["latin"],
});

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
});

export const metadata = {
  title: { default: "Skylark College", template: "%s | Skylark College" },
  description:
    "Skylark College is a co-educational secondary school offering quality education from JSS1 to SS3 in a safe, supportive environment.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${frankRuhlLibre.variable} ${publicSans.variable} antialiased`}
    >
      <body className="flex min-h-dvh flex-col bg-white font-sans text-ink">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
