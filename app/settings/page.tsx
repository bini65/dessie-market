
"use client";

import { useState, useEffect, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "next-themes";

export default function SettingsPage() {
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();
  const { theme, resolvedTheme, setTheme } = useTheme();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Name update
  const [fullName, setFullName] = useState("");
  const [updatingName, setUpdatingName] = useState(false);
  const [nameMessage, setNameMessage] = useState("");
  const [nameError, setNameError] = useState("");

  // Password update
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPass, setUpdatingPass] = useState(false);
  const [passMessage, setPassMessage] = useState("");
  const [passError, setPassError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isDark = mounted && resolvedTheme === "dark";

  // LOAD USER
  useEffect(() => {
    setMounted(true);

    async function getUser() {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

               if (error && error.message !== "Auth session missing!") {
          console.error("User loading error:", error.message);
        }

        setUser(user || null);

        if (user) {
          setFullName(user.user_metadata?.full_name || "");
        }
      } catch (error) {
        console.error("Could not load user:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    getUser();
  }, []);

  // UPDATE NAME
  const handleUpdateName = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!fullName.trim()) {
      setNameError("Please enter your full name.");
      return;
    }

    setUpdatingName(true);
    setNameMessage("");
    setNameError("");

    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: fullName.trim() },
      });

      if (error) {
        setNameError(error.message);
      } else {
        setNameMessage(t("nameUpdated"));

        setUser((previous: any) => ({
          ...previous,
          user_metadata: {
            ...previous?.user_metadata,
            full_name: fullName.trim(),
          },
        }));
      }
    } catch {
      setNameError("Something went wrong. Please try again.");
    } finally {
      setUpdatingName(false);
    }
  };

  // UPDATE PASSWORD
  const handleUpdatePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setPassError("");
    setPassMessage("");

    if (newPassword.length < 6) {
      setPassError("Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassError("Passwords do not match.");
      return;
    }

    setUpdatingPass(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setPassError(error.message);
      } else {
        setPassMessage(t("passwordUpdated"));
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setPassError("Something went wrong. Please try again.");
    } finally {
      setUpdatingPass(false);
    }
  };

  // LOGOUT
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setUser(null);
    router.push("/");
    router.refresh();
  };

     // DELETE ACCOUNT
  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      "WARNING: Are you sure you want to permanently delete your account? All your order history will be lost and this cannot be undone."
    );

    if (!confirmDelete) return;

    try {
      // 1. Delete the user's orders first
      const { error: ordersError } = await supabase
        .from("orders")
        .delete()
        .eq("user_id", user.id);

      if (ordersError) throw ordersError;

      // 2. Call our secure API to delete the actual account
      const response = await fetch("/api/delete-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });

      if (!response.ok) {
        throw new Error("Failed to delete user account.");
      }

      // 3. Log them out and redirect
      await supabase.auth.signOut();
      alert("Your account has been permanently deleted.");
      router.push("/");
      
    } catch (error: any) {
      alert("Error deleting account: " + error.message);
    }
  };
  // LOADING SCREEN
  if (loading) {
    return (
      <main className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-sm font-semibold text-[var(--muted)]">
            Loading settings...
          </p>
        </div>
      </main>
    );
  }

  // COMMON SETTINGS
  const CommonSettings = () => (
    <>
      {/* APPEARANCE */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-5 sm:p-7 shadow-sm">

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-xl">
            🎨
          </div>

          <div>
            <h2 className="text-lg font-black">
              Appearance
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Customize how Dessie Market looks.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--surface-soft)] flex items-center justify-center text-xl">
              {isDark ? "🌙" : "☀️"}
            </div>

            <div>
              <p className="font-bold text-sm">
                {isDark ? t("themeDark") : t("themeLight")}
              </p>
              <p className="text-xs text-[var(--muted)] mt-1">
                Choose your preferred theme.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!mounted}
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 text-sm font-bold hover:border-emerald-500 transition disabled:opacity-50"
          >
            {isDark ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>
      </section>

      {/* LANGUAGE */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-5 sm:p-7 shadow-sm">

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-xl">
            🌍
          </div>

          <div>
            <h2 className="text-lg font-black">
              {t("languageSettings")}
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Choose your preferred language.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setLanguage("en")}
            className={`rounded-xl py-3.5 font-bold text-sm transition ${
              language === "en"
                ? "bg-emerald-700 text-white shadow-md"
                : "bg-[var(--surface-soft)] text-[var(--foreground)] hover:border-emerald-500 border border-transparent"
            }`}
          >
            🇬🇧 {t("englishLang")}
          </button>

          <button
            type="button"
            onClick={() => setLanguage("am")}
            className={`rounded-xl py-3.5 font-bold text-sm transition ${
              language === "am"
                ? "bg-emerald-700 text-white shadow-md"
                : "bg-[var(--surface-soft)] text-[var(--foreground)] hover:border-emerald-500 border border-transparent"
            }`}
          >
            🇪🇹 {t("amharicLang")}
          </button>
        </div>
      </section>

      {/* ABOUT */}
      <Link
        href="/about"
        className="group flex items-center justify-between gap-4 bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-5 sm:p-7 shadow-sm hover:border-emerald-500 hover:shadow-md transition"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-2xl">
            ℹ️
          </div>

          <div>
            <h2 className="font-black text-lg">
              About Dessie Market
            </h2>
            <p className="text-sm text-[var(--muted)] mt-1">
              Discover our story, mission and community.
            </p>
          </div>
        </div>

        <span className="text-2xl text-emerald-600 group-hover:translate-x-1 transition-transform">
          →
        </span>
      </Link>
    </>
  );

  // VISITOR SETTINGS
  if (!user) {
    return (
      <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] px-4 pt-7 pb-24 transition-colors duration-300">

        <div className="max-w-2xl mx-auto">

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            ← Back to Home
          </Link>

          {/* HEADER */}
          <div className="mt-8 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-2xl">
                ⚙️
              </div>

              <div>
                <h1 className="text-3xl font-black">
                  {t("settingsTitle")}
                </h1>
                <p className="text-sm text-[var(--muted)] mt-1">
                  {t("settingsSubtitle")}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-5">

            <CommonSettings />

            {/* LOGIN AND SIGNUP */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] via-[#087653] to-[#0d9870] p-6 sm:p-8 text-white shadow-lg">

              <div className="absolute -right-12 -top-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
              <div className="absolute -bottom-16 -left-10 w-48 h-48 rounded-full bg-yellow-400/10 blur-2xl" />

              <div className="relative">
                <div className="text-3xl mb-4">
                  🛍️
                </div>

                <h2 className="text-2xl sm:text-3xl font-black">
                  Join Dessie Market
                </h2>

                <p className="text-sm text-emerald-100 mt-3 leading-6 max-w-md">
                  Create your account to manage your orders,
                  save your information and enjoy shopping
                  with your local community.
                </p>

                <div className="grid grid-cols-2 gap-3 mt-7">

                  <Link
                    href="/login"
                    className="text-center rounded-xl bg-white text-emerald-900 py-3.5 font-black text-sm hover:bg-emerald-50 transition"
                  >
                    Login
                  </Link>

                  <Link
                    href="/signup"
                    className="text-center rounded-xl bg-yellow-400 text-emerald-950 py-3.5 font-black text-sm hover:bg-yellow-300 transition"
                  >
                    Sign Up
                  </Link>

                </div>
              </div>
            </section>

          </div>

          <div className="text-center mt-10">
            <p className="text-xs font-black tracking-widest text-[var(--muted)]">
              DESSIE <span className="text-emerald-600">MARKET</span>
            </p>
            <p className="text-xs text-[var(--muted)] mt-2">
              Your Marketplace. Your Community.
            </p>
          </div>

        </div>
      </main>
    );
  }

  // LOGGED-IN CUSTOMER SETTINGS
  const displayName =
    fullName || user.user_metadata?.full_name || user.email?.split("@")[0] || "Customer";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word: string) => word[0]?.toUpperCase())
    .join("");

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] pb-24 px-4 pt-7 sm:pt-10 transition-colors duration-300">

      <div className="mx-auto max-w-3xl">

        {/* BACK */}
        <Link
          href="/my-orders"
          className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:underline mb-7"
        >
          ← {t("backToProfile")}
        </Link>

        {/* HEADER */}
        <div className="mb-8 flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-2xl">
            ⚙️
          </div>

          <div>
            <h1 className="text-3xl sm:text-4xl font-black">
              {t("settingsTitle")}
            </h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              {t("settingsSubtitle")}
            </p>
          </div>
        </div>

        {/* CUSTOMER PROFILE */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] via-[#087653] to-[#0d9870] p-6 sm:p-8 text-white shadow-lg mb-7">

          <div className="absolute -right-12 -top-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-20 -left-10 w-48 h-48 rounded-full bg-yellow-400/10 blur-2xl" />

          <div className="relative flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-2xl sm:text-3xl font-black">
              {initials || "DM"}
            </div>

            <div className="min-w-0">
              <p className="text-emerald-100 text-xs font-bold uppercase tracking-widest mb-1">
                Dessie Market Customer
              </p>

              <h2 className="text-xl sm:text-2xl font-black truncate">
                {displayName}
              </h2>

              <p className="text-sm text-emerald-100 truncate mt-1">
                {user.email || "Your account"}
              </p>
            </div>
          </div>

          <div className="relative mt-6 pt-5 border-t border-white/20 flex justify-between items-center">
            <span className="text-sm text-emerald-100">
              Account Settings
            </span>

            <span className="text-xs font-bold bg-yellow-400 text-emerald-950 px-3 py-1.5 rounded-full">
              CUSTOMER
            </span>
          </div>
        </section>

        <div className="space-y-6">

          {/* COMMON SETTINGS */}
          <CommonSettings />

          {/* ACCOUNT INFORMATION */}
          <section className="bg-[var(--surface)] rounded-3xl p-5 sm:p-7 border border-[var(--border)] shadow-sm">

            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-xl">
                👤
              </div>

              <div>
                <h2 className="text-lg font-black">
                  {t("accountInfo")}
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Manage your personal information.
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdateName} className="space-y-5">

              <div>
                <label className="block text-sm font-bold mb-2">
                  {t("fullName")}
                </label>

                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  maxLength={100}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3.5 text-sm text-[var(--foreground)] outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition"
                  placeholder={t("fullNamePlaceholder")}
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  value={user.email || ""}
                  disabled
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3.5 text-sm text-[var(--muted)] opacity-80 cursor-not-allowed"
                />
              </div>

              {nameError && (
                <p className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-3 text-sm text-red-600 dark:text-red-400">
                  {nameError}
                </p>
              )}

              {nameMessage && (
                <p className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3 text-sm text-emerald-700 dark:text-emerald-400 font-bold">
                  ✓ {nameMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={updatingName || !fullName.trim()}
                className="w-full sm:w-auto rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-7 py-3.5 font-bold text-sm transition disabled:opacity-50"
              >
                {updatingName ? t("saving") : `✓ ${t("saveChanges")}`}
              </button>

            </form>
          </section>

          {/* SECURITY */}
          <section className="bg-[var(--surface)] rounded-3xl p-5 sm:p-7 border border-[var(--border)] shadow-sm">

            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-xl">
                🔐
              </div>

              <div>
                <h2 className="text-lg font-black">
                  {t("securitySettings")}
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Keep your account secure.
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdatePassword} className="space-y-5">

              <div>
                <label className="block text-sm font-bold mb-2">
                  {t("newPasswordLabel")}
                </label>

                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3.5 text-sm text-[var(--foreground)] outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition"
                  placeholder="Enter your new password"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">
                  {t("confirmNewPasswordLabel")}
                </label>

                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3.5 text-sm text-[var(--foreground)] outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition"
                  placeholder="Confirm your new password"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-[var(--muted)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="accent-emerald-600 w-4 h-4"
                />
                Show password
              </label>

              {passError && (
                <p className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-3 text-sm text-red-600 dark:text-red-400">
                  {passError}
                </p>
              )}

              {passMessage && (
                <p className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3 text-sm text-emerald-700 dark:text-emerald-400 font-bold">
                  ✓ {passMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={updatingPass || !newPassword || !confirmPassword}
                className="w-full sm:w-auto rounded-xl bg-[#17231d] dark:bg-emerald-700 hover:bg-emerald-800 text-white px-7 py-3.5 font-bold text-sm transition disabled:opacity-50"
              >
                {updatingPass ? t("updatingPassword") : `🔒 ${t("changePassword")}`}
              </button>

            </form>
          </section>

                   {/* LOGOUT */}
          <section className="rounded-3xl p-5 sm:p-7 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50">

            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl bg-red-100 dark:bg-red-900/40 flex items-center justify-center text-xl">
                🚪
              </div>

              <div>
                <h2 className="text-lg font-black text-red-700 dark:text-red-400">
                  {t("dangerZone")}
                </h2>
                <p className="text-xs text-red-600/70 dark:text-red-400/70">
                  Account access
                </p>
              </div>
            </div>

            <p className="text-sm text-red-700/80 dark:text-red-300/80 mb-5 leading-6">
              {t("logoutDesc")}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full sm:w-auto rounded-xl bg-red-600 hover:bg-red-700 text-white px-7 py-3.5 font-bold text-sm transition"
              >
                ↪ {t("logout")}
              </button>

              <button
                type="button"
                onClick={handleDeleteAccount}
                className="w-full sm:w-auto rounded-xl bg-white dark:bg-red-950/40 border-2 border-red-600 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white dark:hover:bg-red-900 transition px-7 py-3.5 font-bold text-sm"
              >
                🗑️ Delete My Account Permanently
              </button>
            </div>

          </section>
        </div>

        {/* FOOTER */}
        <div className="text-center py-10">
          <p className="text-xs font-black tracking-widest text-[var(--muted)]">
            DESSIE <span className="text-emerald-600">MARKET</span>
          </p>
          <p className="text-xs text-[var(--muted)] mt-2">
            Your Marketplace. Your Community.
          </p>
        </div>

      </div>
    </main>
  );
}
