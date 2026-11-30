
"use client";

import { useLanguage } from "../context/LanguageContext";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../lib/supabase";

export default function UpdatePasswordPage() {
  const { t } = useLanguage();
  const router = useRouter();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [checking, setChecking] = useState(true);
  const [validSession, setValidSession] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Verify that the customer opened this page through
  // a valid Supabase password recovery link.
  useEffect(() => {
    let mounted = true;

    const checkRecoverySession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error || !data.session) {
        setValidSession(false);
      } else {
        setValidSession(true);
      }

      setChecking(false);
    };

    checkRecoverySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        setValidSession(true);
        setChecking(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleUpdatePassword = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError(t("passShortError"));
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t("passMismatch"));
      return;
    }

    if (!validSession) {
      setError(t("linkInvalid"));
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setError(error.message);
        return;
      }

      setSuccess(t("passUpdated"));

      setNewPassword("");
      setConfirmPassword("");

      await supabase.auth.signOut();

      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch {
      setError(t("somethingWrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
   <main className="min-h-screen bg-[#f7f9f7] dark:bg-transparent flex items-center justify-center px-4 py-10 transition-colors">
      <div className="w-full max-w-5xl bg-white dark:bg-gray-900 rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">

        {/* LEFT SIDE */}
        <div className="hidden md:flex flex-col justify-between bg-[#064e3b] text-white p-12 relative overflow-hidden">

          <div className="absolute -top-20 -right-20 w-72 h-72 bg-emerald-400/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-yellow-400/10 rounded-full blur-3xl" />

          <div className="relative z-10">
            <Link href="/" className="text-2xl font-black tracking-tight">
              DESSIE <span className="text-yellow-400">MARKET</span>
            </Link>

            <div className="mt-24">
              <div className="text-6xl mb-6">🔐</div>

              <h1 className="text-4xl font-black leading-tight">
               {t("freshStart")}
                <br />
                {t("secureAccount")}
              </h1>

              <p className="text-emerald-100 mt-6 leading-7">
                {t("freshStartDesc")}
              </p>
            </div>
          </div>

          <p className="relative z-10 text-sm text-emerald-200">
            {t("communityMarket")}
          </p>
        </div>

        {/* RIGHT SIDE */}
        <div className="p-7 sm:p-12 flex flex-col justify-center">

          <Link
            href="/"
            className="md:hidden text-xl font-black text-emerald-900 mb-10"
          >
            DESSIE <span className="text-yellow-500">MARKET</span>
          </Link>

          {checking ? (
            <div className="text-center py-12">
              <div className="w-10 h-10 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="mt-5 text-gray-500">
              {t("verifyingLink")}
              </p>
            </div>
          ) : !validSession ? (
            <div className="text-center">
              <div className="text-5xl mb-5">⚠️</div>

              <h2 className="text-2xl font-black text-gray-900">
                {t("linkUnavailable")}
              </h2>

              <p className="text-gray-500 mt-3 leading-6">
                {t("linkExpiredDesc")}
              </p>

              <Link
                href="/forgot-password"
                className="mt-8 block w-full bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-4 rounded-xl text-center transition"
              >
                {t("requestNewLink")}
              </Link>

              <Link
                href="/login"
                className="block mt-5 text-sm text-emerald-800 font-semibold"
              >
                {t("backToLoginSmall")}
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <div className="text-4xl mb-4">🔑</div>

                <h2 className="text-3xl font-black text-gray-900">
                  {t("updatePassTitle")}
                </h2>

                <p className="text-gray-500 mt-3">
                  {t("updatePassDesc")}
                </p>
              </div>

              <form
                onSubmit={handleUpdatePassword}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    {t("newPassword")}
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={t("newPasswordPlaceholder")}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className="w-full border border-gray-200 rounded-xl px-4 py-4 pr-16 outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-emerald-800"
                    >
                      {showPassword ? t("hide") : t("show")}
                    </button>
                  </div>

                  <p className="text-xs text-gray-400 mt-2">
                    {t("useEightChars")}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    {t("confirmPassword")}
                  </label>

                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t("confirmPasswordPlaceholder")}
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full border border-gray-200 rounded-xl px-4 py-4 outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl text-sm">
                    {success}
                    <p className="mt-1 text-xs">
                      {t("redirectingLogin")}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !!success}
                  className="w-full bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-900/20 transition"
                >
                  {loading ? t("updatingPass") : t("updatePassBtn")}
                </button>
              </form>

              <p className="text-center text-sm text-gray-500 mt-8">
               {t("rememberPass")}{" "}
                <Link
                  href="/login"
                  className="text-emerald-800 font-bold hover:underline"
                >
                 {t("loginSmall")}
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
