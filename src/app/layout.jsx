import { Geist } from "next/font/google";
import "./globals.scss";
import Header from "@/components/header/header";
import Footer from "@/components/footer/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "Lokasyon Oyun",
    template: "%s | Lokasyon Oyun",
  },
  description: "Eğitici ve etkileşimli matematik oyunları platformu - Lokasyon Oyun.",
  keywords: [
    "Lokasyon Oyun",
    "Lokasyon Matematik",
    "matematik oyunları",
    "eğitici oyunlar",
    "interaktif matematik",
  ],
  authors: [{ name: "Samet Can Gözüaçık" }],
  openGraph: {
    title: "Lokasyon Oyun",
    description: "Eğitici ve etkileşimli matematik oyunları platformu.",
    siteName: "Lokasyon Oyun",
    locale: "tr_TR",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="tr"
      className={geistSans.variable}
      suppressHydrationWarning
    >
      <body>
        <Header />
        <main style={{ flex: 1 }}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}