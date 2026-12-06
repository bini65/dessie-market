
"use client";

import { useState } from "react";
import { useLanguage } from "../context/LanguageContext";

export default function ContactSupport() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <div className="fixed bottom-20 right-3 z-[90] flex flex-col items-end sm:bottom-6 sm:right-5">

      {/* SUPPORT POPUP */}
      {isOpen && (
        <div className="mb-3 flex max-h-[min(470px,calc(100dvh-130px))] w-[min(310px,calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl shadow-gray-900/15 animate-in fade-in slide-in-from-bottom-2 duration-200 dark:border-gray-700 dark:bg-gray-900">

          {/* HEADER */}
          <div className="relative shrink-0 bg-[#064e3b] px-4 py-4 text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-xl">
                  🎧
                </div>

                <div>
                  <p className="text-[9px] font-bold tracking-[2px] text-amber-300">
                    DESSIE MARKET
                  </p>
                  <h2 className="text-base font-black">
                    {t("supportTitle")}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close support"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <p className="mt-3 text-xs leading-5 text-emerald-100">
              {t("supportDescription")}
            </p>
          </div>

          {/* CONTENT */}
          <div className="overflow-y-auto p-3">

            <p className="mb-2 text-[10px] font-black uppercase tracking-wider text-gray-400">
              {t("supportChoose")}
            </p>

            <div className="space-y-2">

              {/* TELEGRAM */}
              <a
                href="https://t.me/DessieMarketSupport"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3 transition hover:border-blue-300 hover:bg-blue-50 dark:border-blue-900/40 dark:bg-blue-950/20"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#229ED9] text-white">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                    <path d="M21.9 4.6c.2-1-.8-1.5-1.6-1.2L2.8 10.2c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.7.1 1 .8 1 .5 0 .8-.2 1.1-.5l2.2-2.1 4.6 3.4c.8.4 1.4.2 1.6-.8L21.9 4.6ZM8 12.8l9.9-6.2c.5-.3.9-.1.5.2l-8.2 7.4-.3 3.1L8 12.8Z" />
                  </svg>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">
                    {t("supportTelegram")}
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                    {t("supportTelegramDesc")}
                  </p>
                </div>

                <span className="text-blue-500 transition group-hover:translate-x-1">
                  →
                </span>
              </a>

              {/* PHONE */}
              <a
                href="tel:+251927445254"
                className="group flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 transition hover:border-emerald-300 hover:bg-emerald-50 dark:border-emerald-900/40 dark:bg-emerald-950/20"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.2 18a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 3.18 2 2 0 0 1 4.06 1h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.04 8.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">
                    {t("supportCall")}
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                    +251 927 445 254
                  </p>
                </div>

                <span className="text-emerald-600 transition group-hover:translate-x-1">
                  →
                </span>
              </a>
            </div>

            {/* HELP MESSAGE */}
            <div className="mt-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
              <p className="text-xs font-bold text-gray-800 dark:text-white">
                💬 {t("supportHappy")}
              </p>

              <p className="mt-1 text-[11px] leading-5 text-gray-500 dark:text-gray-400">
                {t("supportHelpText")}
              </p>
            </div>

            {/* FOOTER */}
            <div className="mt-3 border-t border-gray-100 pt-3 text-center dark:border-gray-800">
              <p className="text-xs font-black text-emerald-800 dark:text-emerald-400">
                Dessie<span className="text-amber-500">Market</span>
              </p>
              <p className="mt-0.5 text-[9px] text-gray-400">
                {t("supportSlogan")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING BUTTON */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? t("supportClose") : t("supportOpen")}
        aria-expanded={isOpen}
        className="group flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/80 bg-[#064e3b] text-white shadow-lg shadow-emerald-950/25 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-800 active:scale-95 sm:h-auto sm:w-auto sm:gap-2 sm:rounded-full sm:py-2 sm:pl-3 sm:pr-4"
      >
        <span className="relative flex h-8 w-8 items-center justify-center">
          {isOpen ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 transition group-hover:scale-110">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          )}

          {!isOpen && (
            <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-[#064e3b] bg-amber-400" />
          )}
        </span>

        <span className="hidden text-xs font-extrabold sm:inline">
          {isOpen ? t("supportClose") : t("supportOpen")}
        </span>
      </button>
    </div>
  );
}
