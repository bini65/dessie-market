"use client";

import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "next-themes";
import { useCart } from "@/app/context/CartContext";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";

export default function Header() {
  const { t } = useLanguage();
  const { cartCount } = useCart();
  const { cart } = useCart();
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration errors by waiting for the component to mount
  useEffect(() => {
    setMounted(true);
  }, []);
const [searchQuery, setSearchQuery] = useState("");

  // Calculate total items in cart
  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  // Check if user is logged in
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    // Listen for login/logout changes
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-md dark:bg-gray-900 dark:border-gray-800 transition-colors">
      
      {/* Desktop & Mobile Top Bar */}
      <div className="mx-auto flex h-16 md:h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
               {/* LOGO */}
        <Link href="/" className="group flex items-center gap-2 md:gap-3">
          <div className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-lg shadow-emerald-700/20 transition group-hover:scale-105">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6 md:h-7 md:w-7">
              <path d="M3 9h18l-2 12H5L3 9Z" />
              <path d="M8 9V6a4 4 0 0 1 8 0v3" />
              <path d="M9 14h6" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-emerald-800 dark:text-emerald-500">
              Dessie<span className="text-amber-500">Market</span>
            </h1>
            <p className="hidden md:block text-[10px] font-semibold tracking-[2px] text-gray-400">
              YOUR MARKETPLACE
            </p>
          </div>
        </Link>

        {/* DESKTOP ABOUT LINK - THIS MUST BE OUTSIDE THE LOGO LINK */}
        <Link href="/about" className="hidden md:flex ml-6 text-sm font-bold text-gray-500 hover:text-emerald-700 transition">
          {t("about")}
        </Link>

        {/* ACTION BUTTONS */}
        <div className="flex items-center gap-2 sm:gap-4">
          
                    {/* LOGGED IN / LOGGED OUT STATES */}
          {user ? (
            <Link href="/my-orders" className="hidden sm:flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold hover:underline">
             {t("account")}, {user.user_metadata?.full_name || user.email?.split("@")[0].replace("phone_", "")}
            </Link>
          ) : (
            <>
              <Link href="/signup" className="hidden sm:flex items-center gap-2 rounded-xl border border-emerald-700 px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-500 dark:hover:bg-gray-800">
                {t("register")}
              </Link>
              <Link href="/login" className="hidden sm:flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition hover:bg-emerald-800">
                {t("login")}
              </Link>
            </>
          )}

          {/* TRACK ORDER (Desktop) - THIS IS NOW OUTSIDE THE IF/ELSE */}
          <Link href="/track" className="hidden sm:flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 border border-emerald-200 transition hover:bg-emerald-100 dark:bg-gray-800 dark:text-emerald-400 dark:border-gray-700">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {t("trackOrder")}
          </Link>

          {/* PROFILE ICON */}
          <Link href={user ? "/my-orders" : "/login"} className="flex h-10 w-10 md:h-11 md:w-11 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-gray-700 transition hover:border-emerald-600 hover:bg-emerald-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 md:h-6 md:w-6">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
          </Link>

                  

                    {/* LANGUAGE TOGGLE */}
          <button
            onClick={() => setLanguage(language === "en" ? "am" : "en")}
            className="flex h-10 md:h-11 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm font-bold text-gray-700 transition hover:border-emerald-600 hover:bg-emerald-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300"
          >
            {language === "en" ? "🇬🇧 EN" : "🇪🇹 አማ"}
          </button>

                    {/* SETTINGS (Desktop) */}
          <Link href="/settings" className="hidden sm:flex h-10 md:h-11 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-bold text-gray-700 transition hover:border-emerald-600 hover:bg-emerald-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300">
            <span className="mr-2">⚙️</span>
            Settings
          </Link>

          {/* CART ICON with BADGE */}
          <Link href="/cart" className="relative flex h-10 w-10 md:h-11 md:w-11 items-center justify-center rounded-xl bg-gray-900 text-white transition hover:bg-gray-800 dark:bg-emerald-600 dark:hover:bg-emerald-500">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 md:h-6 md:w-6">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
      {/* MOBILE BOTTOM NAVIGATION */}
      <div className="fixed bottom-0 left-0 z-50 w-full border-t border-gray-200 bg-white pb-safe dark:bg-gray-900 dark:border-gray-800 sm:hidden">
        <div className="flex justify-around items-center h-16">
          
          {/* HOME */}
          <Link href="/" className="flex flex-col items-center justify-center w-full h-full text-gray-500 dark:text-gray-400 hover:text-emerald-700">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
            <span className="text-[10px] font-semibold mt-1">{t("home")}</span>
          </Link>

          {/* TRACK */}
          <Link href="/track" className="flex flex-col items-center justify-center w-full h-full text-gray-500 dark:text-gray-400 hover:text-emerald-700">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className="text-[10px] font-semibold mt-1">{t("track")}</span>
          </Link>

          {/* CART */}
          <Link href="/cart" className="flex flex-col items-center justify-center w-full h-full text-gray-500 dark:text-gray-400 relative hover:text-emerald-700">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
            {cartItemCount > 0 && (
              <span className="absolute top-1 right-4 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-white">{cartItemCount}</span>
            )}
            <span className="text-[10px] font-semibold mt-1">{t("cart")}</span>
          </Link>

          {/* PROFILE */}
          <Link href={user ? "/my-orders" : "/login"} className="flex flex-col items-center justify-center w-full h-full text-gray-500 dark:text-gray-400 hover:text-emerald-700">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
            <span className="text-[10px] font-semibold mt-1">{user ? t("account") : t("login")}</span>
          </Link>
                    {/* SETTINGS */}
          <Link href="/settings" className="flex flex-col items-center justify-center w-full h-full text-gray-500 dark:text-gray-400 hover:text-emerald-700">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
            <span className="text-[10px] font-semibold mt-1">{t("settingsTitle")}</span>
          </Link>

        </div>
      </div>
    </header>
  );
}