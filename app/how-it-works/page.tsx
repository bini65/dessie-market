"use client";

import Link from "next/link";
import { useLanguage } from "../context/LanguageContext";
import { Playfair_Display } from "next/font/google";

const display = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

export default function HowItWorksPage() {
  const { t, language } = useLanguage();
  const headingFont = language === "en" ? display.className : "";

  const steps = [
    { title: t("step1Title"), desc: t("step1Desc"), icon: "🔍" },
    { title: t("step2Title"), desc: t("step2Desc"), icon: "🛒" },
    { title: t("step3Title"), desc: t("step3Desc"), icon: "💳" },
    { title: t("step4Title"), desc: t("step4Desc"), icon: "📸" },
    { title: t("step5Title"), desc: t("step5Desc"), icon: "🛵" },
  ];

  return (
    <main className="min-h-screen bg-[#faf8f4] pb-24 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      
      {/* HERO SECTION */}
      <section className="bg-[#064e3b] px-4 pt-16 pb-12 text-center text-white md:pt-24 md:pb-16">
        <div className="mx-auto max-w-3xl">
          <h1 className={`${headingFont} text-3xl font-black tracking-tight sm:text-5xl mb-4`}>
            {t("howTitle")}
          </h1>
          <p className="text-sm leading-relaxed text-emerald-100 sm:text-lg sm:leading-8">
            {t("howSubtitle")}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 -mt-8 relative z-10">
        
        {/* VIDEO SECTION */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-800 mb-10">
          <div className="p-6 md:p-10 text-center">
            <h2 className={`${headingFont} text-2xl font-black mb-4`}>{t("watchVideo")}</h2>
            <p className="text-sm text-gray-500 mb-6">Watch this short video to see exactly how to place your order step by step.</p>
            
            {/* REAL YOUTUBE VIDEO (Masked Header) */}
            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg border-2 border-emerald-900/10 bg-black group">
              <iframe
                src="https://www.youtube.com/embed/-SUFVEMLcAg?rel=0&modestbranding=1&showinfo=0&controls=1"
                title="How to order from Dessie Market"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              ></iframe>
              
              {/* This transparent bar covers the YouTube title and logo at the top */}
              <div className="absolute top-0 left-0 right-0 h-14 bg-transparent z-10 pointer-events-none" />
              
              {/* Optional: Add your own watermark so it looks professional */}
              <div className="absolute top-4 left-4 z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                  Dessie Market Tutorial
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* STEPS SECTION */}
        <div className="space-y-4 mb-12">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col sm:flex-row gap-5 items-start bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm transition hover:shadow-md">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-3xl">
                {step.icon}
              </div>
              <div>
                <h3 className={`${headingFont} text-lg font-black text-emerald-900 dark:text-emerald-400 mb-2`}>{step.title}</h3>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* RULES & SAFETY SECTION */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-3xl p-6 md:p-8 mb-12 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <span className="text-3xl">🛡️</span>
            <h2 className={`${headingFont} text-2xl font-black text-amber-900 dark:text-amber-500`}>{t("rulesTitle")}</h2>
          </div>
          <ul className="space-y-4">
            {[t("rule1"), t("rule2"), t("rule3"), t("rule4")].map((rule, i) => (
              <li key={i} className="flex gap-3 text-sm text-amber-900/80 dark:text-amber-100/70 leading-relaxed">
                <span className="text-amber-500 font-bold shrink-0 mt-0.5">•</span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* HELP SECTION */}
        <div className="bg-gradient-to-br from-emerald-700 to-[#064e3b] rounded-3xl p-8 md:p-12 text-center text-white shadow-xl">
          <h2 className={`${headingFont} text-2xl md:text-3xl font-black mb-3`}>{t("needHelp")}</h2>
          <p className="text-emerald-100 mb-7 text-sm md:text-base max-w-md mx-auto">{t("needHelpDesc")}</p>
          <a href="https://t.me/DessieMarketSupport" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white text-emerald-900 px-8 py-3.5 font-bold shadow-lg transition hover:scale-105">
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M21.9 4.6c.2-1-.8-1.5-1.6-1.2L2.8 10.2c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.7.1 1 .8 1 .5 0 .8-.2 1.1-.5l2.2-2.1 4.6 3.4c.8.4 1.4.2 1.6-.8L21.9 4.6ZM8 12.8l9.9-6.2c.5-.3.9-.1.5.2l-8.2 7.4-.3 3.1L8 12.8Z" /></svg>
            {t("contactSupport")}
          </a>
        </div>

      </div>
    </main>
  );
}