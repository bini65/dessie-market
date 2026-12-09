"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { useLanguage } from "../context/LanguageContext";
import { dictionary } from "../locales/dictionary";
import { supabase } from "../lib/supabase";
import ContactSupport from "../components/ContactSupport";
import { getOrderPaymentSummary } from "../lib/orderPayment";

type Translator = (key: keyof typeof dictionary.en) => string;
type OrderItem = { id: string; product_name: string; qty: number; price: number };
type Order = {
  id: string;
  track_code: string;
  status: string;
  created_at: string;
  total: number;
  balance_due?: number | null;
  amount_paid_now?: number | null;
  payment_percent?: number | null;
  order_items?: OrderItem[] | null;
};

function statusLabel(status: string, t: Translator) {
  if (status === "delivered" || status === "picked_up" || status === "completed") return t("orderCompleteTitle");
  if (status === "payment_submitted") return t("stage1");
  if (status === "payment_confirmed") return t("stage2");
  if (status === "preparing") return t("stage3");
  if (status === "out_for_delivery") return t("stage4");
  if (status === "ready_for_pickup") return t("stage4Pickup");
  if (status === "rejected") return t("rejected");
  return t("inProcess");
}

function statusColor(status: string) {
  if (status === "completed" || status === "delivered" || status === "picked_up") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300";
  }
  if (status === "rejected") {
    return "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300";
  }
  if (status === "out_for_delivery" || status === "ready_for_pickup") {
    return "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-300";
  }
  return "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300";
}

export default function MyOrdersPage() {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchUserAndOrders() {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        router.push("/login");
        return;
      }

      setUser(currentUser);
      const { data } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false });

      if (data) setOrders(data as Order[]);
      setLoading(false);
    }
    void fetchUserAndOrders();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const displayName = user?.user_metadata?.full_name || "Customer";
  const contactInfo = user?.email?.replace("phone_", "").split("@")[0] || "";
  const level = orders.length >= 10
    ? { name: "Gold VIP", icon: "👑", color: "border-amber-200 bg-amber-50 text-amber-700" }
    : orders.length >= 5
      ? { name: "Silver Member", icon: "🥈", color: "border-slate-300 bg-slate-100 text-slate-600" }
      : orders.length >= 1
        ? { name: "Bronze Member", icon: "🥉", color: "border-orange-200 bg-orange-50 text-orange-700" }
        : { name: "New Customer", icon: "✨", color: "border-emerald-200 bg-emerald-50 text-emerald-700" };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#f5f7f4] font-bold text-emerald-800 dark:bg-slate-950 dark:text-emerald-300">{t("searching")}</div>;
  }

  return (
    <main className="min-h-screen bg-[#f5f7f4] pb-24 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <section className="relative overflow-hidden rounded-b-[2.25rem] bg-gradient-to-br from-emerald-950 via-emerald-800 to-teal-700 px-4 pb-16 pt-8 text-white shadow-lg sm:rounded-b-[3rem] sm:pb-20 sm:pt-11">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[32px] border-white/5" />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="relative mb-4 flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border-4 border-emerald-500 bg-emerald-900 text-3xl shadow-xl sm:h-24 sm:w-24 sm:text-4xl">👤
            <span className={`absolute -bottom-2 -right-3 max-w-[9rem] truncate rounded-full border-2 border-emerald-900 px-2.5 py-1 text-[10px] font-extrabold sm:text-xs ${level.color}`}>{level.icon} {level.name}</span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-200 sm:text-xs">Dessie Market</p>
          <h1 className="mt-1 max-w-full break-words text-2xl font-black sm:text-3xl">Hi, {displayName}!</h1>
          {contactInfo && <p className="mt-1 break-all font-mono text-xs text-emerald-100/80">{contactInfo}</p>}
          <p className="mt-2 max-w-sm text-xs leading-5 text-emerald-100/80 sm:text-sm">{t("welcomeAccount")}</p>
          <div className="mt-5 flex w-full max-w-sm gap-2 sm:mt-6 sm:gap-3">
            <Link href="/settings" className="flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-bold backdrop-blur transition hover:bg-white/20 sm:px-5 sm:text-sm">⚙️ {t("settingsTitle")}</Link>
            <button onClick={handleLogout} className="flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-bold backdrop-blur transition hover:bg-rose-600/80 sm:px-5 sm:text-sm">{t("logout")}</button>
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-7 max-w-4xl px-3 sm:px-4">
        <div className="mb-7 grid grid-cols-2 gap-3 sm:mb-9 sm:gap-4">
          <Link href="/track" className="group flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-md shadow-slate-900/[0.04] transition hover:-translate-y-0.5 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 sm:min-h-32 sm:rounded-3xl">
            <span className="text-2xl transition group-hover:scale-110 sm:text-3xl">🔎</span>
            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 sm:text-sm">{t("trackOrderBtn")}</span>
          </Link>
          <div className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-md shadow-slate-900/[0.04] dark:border-slate-800 dark:bg-slate-900 sm:min-h-32 sm:rounded-3xl">
            <span className="text-2xl sm:text-3xl">🛍️</span>
            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 sm:text-sm">{t("totalOrders")}: {orders.length}</span>
          </div>
        </div>

        <section>
          <div className="mb-4 flex items-end justify-between gap-3 px-1">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">Dessie Market</p>
              <h2 className="mt-1 text-xl font-black sm:text-2xl">{t("orderHistory")}</h2>
            </div>
            <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm dark:bg-slate-900 dark:text-slate-300">{orders.length}</span>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white px-5 py-9 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:px-10 sm:py-12">
              <div className="text-4xl sm:text-5xl">🛍️</div>
              <h3 className="mt-4 text-lg font-bold">{t("noOrdersYet")}</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">{t("noOrdersDesc")}</p>
              <Link href="/" className="mt-6 inline-flex rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800">{t("startShoppingBtn")}</Link>
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-5">
              {orders.map((order) => {
                const items: OrderItem[] = Array.isArray(order.order_items) ? order.order_items : [];
                const isComplete = order.status === "completed" || order.status === "delivered" || order.status === "picked_up";
                const payment = getOrderPaymentSummary(order);
                const trackHref = `/track?code=${encodeURIComponent(order.track_code || "")}`;
                return (
                  <article key={order.id} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.04] transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl">
                    <div className="p-4 sm:p-6">
                      <div className="flex items-start justify-between gap-2 sm:gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">{t("trackingCode")}</p>
                          <p className="mt-1 break-all font-mono text-base font-black tracking-wide text-slate-900 dark:text-white sm:text-lg">{order.track_code}</p>
                        </div>
                        <Link href={trackHref} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-extrabold text-emerald-800 transition hover:bg-emerald-100 focus:outline-none focus:ring-4 focus:ring-emerald-600/15 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-950 sm:px-4 sm:text-xs">
                          <span>📍</span><span>{t("trackThisOrder")}</span><span aria-hidden="true">↗</span>
                        </Link>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
                        <span className={`inline-flex max-w-full items-center rounded-full border px-3 py-1.5 text-[11px] font-extrabold sm:text-xs ${statusColor(order.status)}`}>
                          {order.status === "completed" ? "✓ " : ""}{statusLabel(order.status, t)}
                        </span>
                        <time className="text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">{new Date(order.created_at).toLocaleDateString()}</time>
                      </div>

                      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                        {items.map((item) => (
                          <li key={item.id} className="flex items-start justify-between gap-3 py-3 text-xs sm:text-sm">
                            <span className="min-w-0 font-medium text-slate-700 dark:text-slate-200">{item.product_name} <span className="whitespace-nowrap text-slate-400">× {item.qty}</span></span>
                            <span className="shrink-0 font-bold text-slate-800 dark:text-slate-100">{Number(item.price).toLocaleString()} {t("etb")}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("total")}</span>
                        <span className="text-base font-black text-emerald-800 dark:text-emerald-400 sm:text-lg">{Number(order.total).toLocaleString()} {t("etb")}</span>
                      </div>

                      {isComplete ? (
                        <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/20 sm:px-4">
                          <p className="text-center text-xs font-bold text-emerald-800 dark:text-emerald-300">{t("orderCompleteThanks")}</p>
                          <div className="mt-2 flex justify-between gap-3 border-t border-emerald-200 pt-2 text-[11px] dark:border-emerald-900 sm:text-xs">
                            <span className="text-emerald-800/80 dark:text-emerald-300/80">{payment.isPaidInFull ? t("paidInFullLabel") : `${t("paidBeforeLabel")} (${payment.paidPercent}%)`}</span>
                            <span className="shrink-0 font-bold text-emerald-900 dark:text-emerald-200">{(payment.isPaidInFull ? payment.total : payment.amountPaidNow).toLocaleString()} {t("etb")}</span>
                          </div>
                          {!payment.isPaidInFull && (
                            <div className="flex justify-between gap-3 pt-2 text-[11px] sm:text-xs">
                              <span className="text-emerald-800/80 dark:text-emerald-300/80">{t("paidAtFulfillmentLabel")} ({payment.remainingPercent}%)</span>
                              <span className="shrink-0 font-bold text-emerald-900 dark:text-emerald-200">{payment.balanceDue.toLocaleString()} {t("etb")}</span>
                            </div>
                          )}
                        </div>
                      ) : Number(order.balance_due) > 0 && order.status !== "rejected" && (
                        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-amber-100 bg-amber-50 px-3 py-3 dark:border-amber-900/50 dark:bg-amber-950/20 sm:px-4">
                          <span className="text-[11px] font-bold leading-4 text-amber-800 dark:text-amber-400 sm:text-xs">{t("balanceDueLabel")}</span>
                          <span className="shrink-0 text-sm font-black text-amber-800 dark:text-amber-300">{Number(order.balance_due).toLocaleString()} {t("etb")}</span>
                        </div>
                      )}

                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ContactSupport />
    </main>
  );
}
