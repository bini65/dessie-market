
"use client";

import { useLanguage } from "../context/LanguageContext";
import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
    const { t } = useLanguage();
  const [method, setMethod] = useState<"email" | "phone">("phone");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!contact.trim() || !password) {
      setError("Please enter your login details.");
      setLoading(false);
      return;
    }

    let finalEmail = contact.trim();

    if (method === "phone") {
      finalEmail = `phone_${contact.trim()}@dessiemarket.com`;
    } else {
      finalEmail = finalEmail.toLowerCase();
    }

    try {
      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: finalEmail,
          password,
        });

      if (loginError) {
        setError(
          "We couldn't log you in. Please check your phone/email and password."
        );
        setLoading(false);
        return;
      }

      router.push("/my-orders");
      router.refresh();
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again.");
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
              {t("welcomeBack")}
              </span>

              <h1 className="mt-8 text-5xl font-black leading-tight">
                Your next
                <span className="block text-yellow-400">
                  discovery awaits.
                </span>
              </h1>

              <p className="mt-6 max-w-sm text-base leading-8 text-emerald-100">
                {t("signInDesc")}
              </p>
            </div>
          </div>

          <div className="relative mt-16 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-lg font-bold text-yellow-300">
              {t("goodToSee")}
            </p>
            <p className="mt-2 text-sm text-emerald-100">
             {t("accountKeeps")}
            </p>
          </div>
        </section>

        {/* RIGHT LOGIN PANEL */}
        <section className="p-6 sm:p-10 lg:p-12">

          {/* Mobile brand */}
          <div className="mb-8 flex items-center justify-between lg:hidden">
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

          <div className="mb-8">
            <span className="text-sm font-bold uppercase tracking-widest text-emerald-700">
              {t("yourAccount")}
            </span>

            <h1 className="mt-3 text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">
            {t("loginTitle")}
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              {t("loginSubtitle")}
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <span className="text-lg">⚠️</span>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">

            {/* LOGIN METHOD */}
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-700">
                {t("phoneOrEmail")}
              </label>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMethod("phone");
                    setContact("");
                    setError("");
                  }}
                  className={`rounded-lg py-3 text-sm font-bold transition ${
                    method === "phone"
                      ? "bg-emerald-800 text-white shadow-md"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {t("phoneMethod")}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMethod("email");
                    setContact("");
                    setError("");
                  }}
                  className={`rounded-lg py-3 text-sm font-bold transition ${
                    method === "email"
                      ? "bg-emerald-800 text-white shadow-md"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {t("emailMethod")}
                </button>
              </div>
            </div>

            {/* PHONE OR EMAIL */}
            <div>
              <label
                htmlFor="contact"
                className="mb-2 block text-sm font-bold text-gray-700"
              >
                {method === "phone" ? t("phoneNumberLabel") : t("emailLabel")}
              </label>

              <input
                id="contact"
                type={method === "phone" ? "tel" : "email"}
                required
                autoComplete={method === "phone" ? "tel" : "email"}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={
                  method === "phone"
                    ? "e.g. 0912345678"
                    : "you@example.com"
                }
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            {/* PASSWORD */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-bold text-gray-700"
                >
                 {t("password")}
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-bold text-emerald-700 hover:underline"
                >
                  {t("forgotPassword")}
                </Link>
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("passwordPlaceholderLogin")}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 pr-20 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-700 hover:text-emerald-900"
                >
                  {showPassword ? t("hide") : t("show")}
                </button>
              </div>
            </div>

            {/* SUBMIT */}
            <button
              disabled={loading}
              type="submit"
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-800 py-4 font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:bg-emerald-900 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  {t("loggingIn")}
                </>
              ) : (
                <>
                  {t("loginBtn")}
                  <span className="transition group-hover:translate-x-1">
                    →
                  </span>
                </>
              )}
            </button>
          </form>

          {/* SIGNUP LINK */}
          <div className="mt-7 text-center text-sm text-gray-500">
            {t("noAccount")}{" "}
            <Link
              href="/signup"
              className="font-bold text-emerald-700 hover:text-emerald-900 hover:underline"
            >
              {t("createAccountLink")}
            </Link>
          </div>

          <div className="mt-8 border-t border-gray-100 pt-6 text-center">
            <p className="text-xs leading-6 text-gray-400">
              Your shopping journey, all in one place.
            </p>

            <Link
              href="/"
              className="mt-4 inline-block text-xs font-bold text-emerald-700 hover:underline"
            >
            {t("backToMarket")}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
