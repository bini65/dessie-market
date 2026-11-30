import { ThemeProvider } from "./components/ThemeProvider";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import Header from "./components/Header"; // <-- Import the Header here
import { LanguageProvider } from "./context/LanguageContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dessie Market",
  description: "Buy and sell in Dessie",
  manifest: "/manifest.json",

  verification: {
    google: "-wZDGlnWiI9Xm7W2U2sSRDi1QCnqvojAzwEQKJPeVDk",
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
        <ThemeProvider>
          <LanguageProvider>
            <CartProvider>
              <Header />
              {children}
            </CartProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}