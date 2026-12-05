
"use client";

import { useState } from "react";

export default function ContactSupport() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-4 z-[100] flex flex-col items-end md:bottom-8 md:right-8">

      {/* SUPPORT POPUP */}
      {isOpen && (
        <div className="mb-4 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-2xl shadow-emerald-950/20 animate-in fade-in slide-in-from-bottom-3 duration-200">

          {/* POPUP HEADER */}
          <div className="relative overflow-hidden bg-[#064e3b] p-6 text-white">

            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-400/20 blur-2xl" />

            <div className="relative flex items-start justify-between">

              <div className="flex items-center gap-3">

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl">
                  🎧
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[2px] text-amber-300">
                    DESSIE MARKET
                  </p>

                  <h2 className="mt-1 text-lg font-black">
                    Contact Support
                  </h2>
                </div>

              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close support"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>

            </div>

            <p className="relative mt-5 text-sm leading-6 text-emerald-100">
              Need help with your order, payment or delivery? Get in touch with our support team.
            </p>

          </div>

          {/* POPUP CONTENT */}
          <div className="p-5">

            <h3 className="mb-3 text-xs font-black uppercase tracking-wider text-gray-400">
              Choose how to contact us
            </h3>

            <div className="space-y-3">

              {/* TELEGRAM */}
              <a
                href="https://t.me/DessieMarketSupport"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-3 transition hover:border-blue-300 hover:bg-blue-50"
              >

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#229ED9] text-white shadow-sm transition group-hover:scale-105">

                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-6 w-6"
                  >
                    <path d="M21.9 4.6c.2-1-.8-1.5-1.6-1.2L2.8 10.2c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.7.1 1 .8 1 .5 0 .8-.2 1.1-.5l2.2-2.1 4.6 3.4c.8.4 1.4.2 1.6-.8L21.9 4.6ZM8 12.8l9.9-6.2c.5-.3.9-.1.5.2l-8.2 7.4-.3 3.1L8 12.8Z" />
                  </svg>

                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-gray-900">
                    Telegram Support
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Message us directly
                  </p>
                </div>

                <span className="text-lg text-blue-500 transition group-hover:translate-x-1">
                  →
                </span>

              </a>

              {/* PHONE */}
              <a
                href="tel:+251927445254"
                className="group flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3 transition hover:border-emerald-300 hover:bg-emerald-50"
              >

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition group-hover:scale-105">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.2 18a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 3.18 2 2 0 0 1 4.06 1h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.04 8.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92z" />
                  </svg>

                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-gray-900">
                    Call Customer Support
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    +251 927 445 254
                  </p>
                </div>

                <span className="text-lg text-emerald-600 transition group-hover:translate-x-1">
                  →
                </span>

              </a>

            </div>

            {/* HELP MESSAGE */}
            <div className="mt-5 rounded-2xl bg-gray-50 p-4">

              <div className="flex items-center gap-2">
                <span className="text-lg">💬</span>

                <p className="text-sm font-bold text-gray-800">
                  We're happy to help!
                </p>
              </div>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Have a question about a product, payment or delivery? Contact us using either option above.
              </p>

            </div>

            {/* BRAND FOOTER */}
            <div className="mt-5 border-t border-gray-100 pt-4 text-center">
              <p className="text-xs font-bold text-emerald-800">
                Dessie<span className="text-amber-500">Market</span>
              </p>

              <p className="mt-1 text-[10px] text-gray-400">
                Your Marketplace, Your Choice.
              </p>
            </div>

          </div>
        </div>
      )}

      {/* FLOATING CONTACT BUTTON */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close contact support" : "Open contact support"}
        aria-expanded={isOpen}
        className="group flex items-center gap-3 rounded-full bg-emerald-700 py-2 pl-2 pr-5 text-white shadow-xl shadow-emerald-900/25 transition duration-300 hover:-translate-y-1 hover:bg-emerald-800 hover:shadow-2xl active:scale-95"
      >

        <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white/15">

          {isOpen ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-6 w-6"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6 transition group-hover:scale-110"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          )}

          {!isOpen && (
            <span className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-emerald-700 bg-amber-400" />
          )}

        </span>

        <span className="text-sm font-extrabold tracking-wide">
          {isOpen ? "Close" : "Contact Support"}
        </span>

      </button>

    </div>
  );
}
