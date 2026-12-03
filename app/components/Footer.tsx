"use client";

import Link from "next/link";
import { useLanguage } from "../context/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="hidden sm:block w-full bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <h2 className="text-2xl font-black text-emerald-800 dark:text-emerald-500">
              Dessie<span className="text-amber-500">Market</span>
            </h2>
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 max-w-sm leading-6">
              Your trusted local marketplace in Dessie. Shop for cosmetics, clothes, bags, and more from local sellers with fast delivery.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link href="/" className="text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 transition">{t("home")}</Link></li>
              <li><Link href="/about" className="text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 transition">{t("about")}</Link></li>
              <li><Link href="/track" className="text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 transition">{t("track")}</Link></li>
              <li><Link href="/cart" className="text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 transition">{t("cart")}</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider mb-4">Support</h3>
            <ul className="space-y-3">
              <li><Link href="/settings" className="text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 transition">{t("settingsTitle")}</Link></li>
              <li><a href="https://t.me/biniman101" target="_blank" rel="noreferrer" className="text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 transition">Telegram Support</a></li>
            </ul>
          </div>

        </div>
        
        <div className="mt-12 border-t border-gray-100 dark:border-gray-800 pt-8 text-center">
          <p className="text-xs text-gray-400">
            © 2026 Dessie Market. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}