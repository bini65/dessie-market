
"use client";

import { useLanguage } from "../context/LanguageContext";
import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleReset = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/update-password`,
        });

      if (resetError) {
        setError(resetError.message);
        setLoading(false);
        return;
      }

      setMessage(
        "If an account exists for this email address, a password recovery link will be sent. Please check your inbox and spam folder."
      );
      setSent(true);
    } catch (err) {
      console.error("Password reset error:", err);
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F4F8F5] dark:bg-transparent px-4 py-8 sm:px-6 transition-colors">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-emerald-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-yellow-200/40 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white dark:bg-gray-900 shadow-2xl shadow-emerald-950/10 lg:grid-cols-2">

        {/* LEFT BRAND PANEL */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#064E3B] p-10 text-white lg:flex">

          <div className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-yellow-400/10 blur-3xl" />

          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-400 text-2xl text-emerald-950">
                🛍️
              </div>
              <div>
                <h2 className="text-xl font-black tracking-wide">
                  DESSIE MARKET
                </h2>
                <p className="text-xs text-emerald-200">
                  Your local marketplace
                </p>
              </div>
            </Link>

            <div className="mt-24">
              <span className="rounded-full border border-emerald-300/30 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-yellow-300">
                Account recovery
              </span>

              <h1 className="mt-8 text-5xl font-black leading-tight">
                Your account.
                <span className="block text-yellow-400">
                  Your access.
                </span>
              </h1>

              <p className="mt-6 max-w-sm text-base leading-8 text-emerald-100">
                Forgot your password? Don't worry. Follow a few simple steps
                to regain access to your Dessie Market account.
              </p>
            </div>
          </div>

          <div className="relative mt-16 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-lg font-bold text-yellow-300">
              We're here to help.
            </p>
            <p className="mt-2 text-sm text-emerald-100">
              Your shopping journey doesn't have to stop here.
            </p>
          </div>
        </section>

        {/* RIGHT FORM PANEL */}
        <section className="p-6 sm:p-10 lg:p-12">

          {/* Mobile brand */}
          <div className="mb-10 flex items-center justify-between lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-800 text-xl">
                🛍️
              </div>
              <div>
                <h2 className="font-black text-emerald-900">
                  DESSIE MARKET
                </h2>
                <p className="text-xs text-gray-500">
                  Your local marketplace
                </p>
              </div>
            </Link>

            <Link
              href="/"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              Home
            </Link>
          </div>

          {/* Recovery icon */}
          <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-3xl">
            {sent ? "✉️" : "🔐"}
          </div>

          {!sent ? (
            <>
              <div className="mb-8">
                <span className="text-sm font-bold uppercase tracking-widest text-emerald-700">
                  Password assistance
                </span>

                <h1 className="mt-3 text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">
                {t("forgotPasswordTitle")}
                </h1>

                <p className="mt-3 text-sm leading-7 text-gray-500">
                 {t("forgotPasswordDesc")}
                </p>
              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  ⚠️ {error}
                </div>
              )}

              <form onSubmit={handleReset} className="space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-bold text-gray-700"
                  >
                    {t("emailAddress")}
                  </label>

                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("emailAddress")}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                  />

                  <p className="mt-2 text-xs leading-5 text-gray-400">
                    {t("phoneRecoveryNote")}
                  </p>
                </div>

                <button
                  disabled={loading}
                  type="submit"
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-800 py-4 font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:bg-emerald-900 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      {t("sendingRecovery")}
                    </>
                  ) : (
                    <>
                      {t("sendResetLink")}
                      <span className="transition group-hover:translate-x-1">
                        →
                      </span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-7 rounded-xl bg-amber-50 p-4">
                <p className="text-sm font-bold text-amber-900">
                  <span className="mr-2">💡</span>
                 {t("phoneRegistered")}
                </p>
                <p className="mt-2 text-xs leading-6 text-amber-800">
                  {t("phoneRegisteredDesc")}
                </p>

                <a
                  href="https://t.me/DessieMarketSupport"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex font-bold text-sm text-emerald-800 hover:underline"
                >
                 {t("contactSupportTelegram")}
                </a>
              </div>
            </>
          ) : (
            /* SUCCESS STATE */
            <div className="py-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">
                ✓
              </div>

              <span className="mt-7 block text-sm font-bold uppercase tracking-widest text-emerald-700">
                {t("requestSubmitted")}
              </span>

              <h1 className="mt-3 text-3xl font-black text-gray-900">
                {t("checkInbox")}
              </h1>

              <p className="mt-4 text-sm leading-7 text-gray-500">
                {message}
              </p>

              <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                <p className="text-sm font-bold text-emerald-900">
                  {t("nextSteps")}
                </p>
                <ul className="mt-3 space-y-3 text-sm text-emerald-800">
                  <li>{t("stepCheckEmail")}</li>
                  <li>{t("stepSpam")}</li>
                  <li>{t("stepOpenLink")}</li>
                  <li>{t("stepNewPass")}</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setMessage("");
                  setError("");
                }}
                className="mt-6 w-full rounded-xl border border-emerald-200 py-3.5 font-bold text-emerald-800 transition hover:bg-emerald-50"
              >
                {t("tryAnother")}
              </button>
            </div>
          )}

          {/* FOOTER */}
          <div className="mt-8 border-t border-gray-100 pt-6 text-center">
            <Link
              href="/login"
              className="text-sm font-bold text-emerald-700 hover:text-emerald-900 hover:underline"
            >
             {t("backToLogin")}
             </Link>

            <p className="mt-5 text-xs text-gray-400">
             {t("forOurPeopleFooter")}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
