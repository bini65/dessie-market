import { ThemeProvider } from "./components/ThemeProvider";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import Header from "./components/Header"; // <-- Import the Header here
import { LanguageProvider } from "./context/LanguageContext";
import Footer from "./components/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dessie Market | Buy & Sell in Dessie, Ethiopia",
  description: "Dessie Market is your local online marketplace in Dessie. Shop for cosmetics, clothes, bags, and more from local sellers with fast delivery.",
  manifest: "/manifest.json",
  verification: {
    google: "-wZDGlnWiI9Xm7W2U2sSRDi1QCnqvojAzwEQKJPeVDk",
  },
  openGraph: {
    title: "Dessie Market | Your Local Marketplace",
    description: "Shop for cosmetics, clothes, bags, and more from local sellers in Dessie. Fast delivery!",
    url: "https://dessie-market.vercel.app",
    siteName: "Dessie Market",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
           <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#064e3b" />
        <link rel="apple-touch-icon" href="/icon-192x192.png" />
      </head>
            <body className={`${inter.className} transition-colors`}>
        {/* Add this script to handle scroll restoration */}
        <script dangerouslySetInnerHTML={{
          __html: `
            if ('scrollRestoration' in window.history) {
              window.history.scrollRestoration = 'manual';
            }
          `
        }} />
        <ThemeProvider>
          <LanguageProvider>
            <CartProvider>
              {/* ... rest of your code */}
              <Header />
              <div className="flex min-h-screen flex-col">
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
            </CartProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}