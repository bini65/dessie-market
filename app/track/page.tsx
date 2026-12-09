"use client";

import { FormEvent, useEffect, useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { dictionary } from "../locales/dictionary";
import { supabase } from "../lib/supabase";
import { getOrderPaymentSummary } from "../lib/orderPayment";

type TrackStage = { key: string; labelKey: keyof typeof dictionary.en; icon: string };
type TrackOrderItem = { id: string; product_name: string; qty: number; price: number };
type TrackOrder = {
  id: string;
  track_code: string;
  status: string;
  delivery_type: string;
  balance_due?: number | null;
  amount_paid_now?: number | null;
  payment_percent?: number | null;
  total?: number | null;
  order_items?: TrackOrderItem[] | null;
};

const deliveryStages: TrackStage[] = [
  { key: "payment_submitted", labelKey: "stage1", icon: "📥" },
  { key: "payment_confirmed", labelKey: "stage2", icon: "💳" },
  { key: "preparing", labelKey: "stage3", icon: "📦" },
  { key: "out_for_delivery", labelKey: "stage4", icon: "🛵" },
  { key: "delivered", labelKey: "stage5", icon: "✅" },
];

const pickupStages: TrackStage[] = [
  ...deliveryStages.slice(0, 3),
  { key: "ready_for_pickup", labelKey: "stage4Pickup", icon: "🏪" },
  { key: "picked_up", labelKey: "stage5Pickup", icon: "✅" },
];

function getActiveStageIndex(status: string, isPickup: boolean) {
  const stages = isPickup ? pickupStages : deliveryStages;
  if (status === "delivered" || status === "picked_up" || status === "completed") return stages.length - 1;
  // Each stored status means the previous step is complete and the next step is active.
  const nextStage: Record<string, number> = {
    payment_submitted: 1,
    payment_confirmed: 2,
    preparing: 3,
    out_for_delivery: 4,
    ready_for_pickup: 4,
  };
  return Math.min(nextStage[status] ?? 1, stages.length - 1);
}

export default function TrackPage() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [orders, setOrders] = useState<TrackOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState("");

  const searchOrders = async (queryText: string) => {
    queryText = queryText.trim();
    if (!queryText || loading) return;

    setLoading(true);
    setSearched(true);
    setSearchError("");
    setOrders([]);

    try {
      let query = supabase.from("orders").select("*, order_items(*)");
      if (queryText.toUpperCase().startsWith("DS-")) {
        query = query.eq("track_code", queryText.toUpperCase());
      } else {
        query = query.eq("phone", queryText);
      }

      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      setOrders((data || []) as TrackOrder[]);
    } catch (error) {
      console.error("Order tracking search failed:", error);
      setSearchError(t("trackSearchError"));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await searchOrders(searchQuery);
  };

  useEffect(() => {
    const trackCode = new URLSearchParams(window.location.search).get("code");
    if (!trackCode) return;
    const frame = window.requestAnimationFrame(() => {
      setSearchQuery(trackCode);
      void searchOrders(trackCode);
    });
    return () => window.cancelAnimationFrame(frame);
    // Load a code passed from My Orders once when this page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="min-h-screen bg-[#f5f7f4] pb-20 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <section className="relative overflow-hidden rounded-b-[2.5rem] bg-gradient-to-br from-emerald-950 via-emerald-800 to-teal-700 px-4 pb-20 pt-12 text-white shadow-lg sm:pb-24 sm:pt-16">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[36px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-32 -left-12 h-64 w-64 rounded-full bg-emerald-400/10 blur-2xl" />
        <div className="relative mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-2xl shadow-inner backdrop-blur">📍</div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-200">Dessie Market</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{t("trackOrderTitle")}</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-emerald-50/85 sm:text-base">{t("trackOrderSubtitle")}</p>
        </div>
      </section>

      <div className="relative mx-auto -mt-9 max-w-3xl px-4">
        <form onSubmit={handleSearch} className="rounded-3xl border border-white/70 bg-white p-3 shadow-xl shadow-emerald-950/10 dark:border-slate-800 dark:bg-slate-900 sm:p-4">
          <label htmlFor="order-search" className="mb-2 ml-1 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("trackingCode")}</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400">
                <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
                <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                id="order-search"
                type="text"
                autoComplete="off"
                placeholder={t("searchPlaceholderTrack")}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10 dark:border-slate-700 dark:bg-slate-800 dark:focus:bg-slate-800"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </div>
            <button disabled={loading || !searchQuery.trim()} type="submit" className="rounded-2xl bg-emerald-700 px-7 py-4 text-sm font-extrabold text-white shadow-md shadow-emerald-800/15 transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-600/20 disabled:cursor-wait disabled:opacity-60">
              {loading ? t("searching") : t("trackBtn")}
            </button>
          </div>
        </form>

        <div aria-live="polite">
          {searchError && <p role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">{searchError}</p>}
          {searched && !loading && !searchError && orders.length === 0 && (
            <div className="mt-8 rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl dark:bg-slate-800">🔎</div>
              <p className="mt-4 font-bold">{t("noOrdersFound")}</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {orders.map((order) => {
            const isPickup = order.delivery_type === "pickup";
            const stages = isPickup ? pickupStages : deliveryStages;
            const currentStage = getActiveStageIndex(order.status, isPickup);
            const isComplete = order.status === "delivered" || order.status === "picked_up" || order.status === "completed";
            const isRejected = order.status === "rejected";
            const items: TrackOrderItem[] = Array.isArray(order.order_items) ? order.order_items : [];
            const payment = getOrderPaymentSummary(order);

            return (
              <article key={order.id} className="overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-lg shadow-slate-900/[0.04] dark:border-slate-800 dark:bg-slate-900">
                <header className={`relative overflow-hidden px-6 py-6 text-white sm:px-8 ${isRejected ? "bg-gradient-to-r from-rose-700 to-red-600" : "bg-gradient-to-r from-emerald-800 to-teal-700"}`}>
                  <div className="pointer-events-none absolute -right-8 -top-20 h-48 w-48 rounded-full border-[24px] border-white/[0.07]" />
                  <div className="relative flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">{t("orderStatus")}</p>
                      <p className="mt-1 text-xl font-black sm:text-2xl">
                        {isRejected ? t("rejected") : isComplete ? t("orderCompleteTitle") : t(stages[currentStage].labelKey)}
                      </p>
                      <span className="mt-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">
                        {isPickup ? "🏪 Pickup" : "🛵 Delivery"}
                      </span>
                    </div>
                    <div className="rounded-2xl border border-white/15 bg-black/10 px-4 py-3 text-right backdrop-blur-sm">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">{t("trackingCode")}</p>
                      <p className="mt-1 font-mono text-lg font-bold tracking-wide">{order.track_code}</p>
                    </div>
                  </div>
                </header>

                {!isRejected && (
                  <div className="px-6 py-7 sm:px-8 sm:py-8">
                    <ol className="space-y-0">
                      {stages.map((stage, index) => {
                        const isDone = isComplete || index < currentStage;
                        const isCurrent = !isComplete && index === currentStage;
                        return (
                          <li key={stage.key} className="flex gap-4 sm:gap-5">
                            <div className="flex w-11 shrink-0 flex-col items-center">
                              <div className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full text-lg transition-all ${isDone ? "bg-emerald-600 text-white shadow-md shadow-emerald-700/20" : isCurrent ? "scale-105 bg-amber-300 text-amber-950 ring-4 ring-amber-100 shadow-lg dark:ring-amber-950" : "bg-slate-100 text-slate-400 dark:bg-slate-800"}`}>
                                {isDone ? "✓" : stage.icon}
                              </div>
                              {index < stages.length - 1 && <div className={`my-1 min-h-8 w-0.5 flex-1 ${index < currentStage ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-800"}`} />}
                            </div>
                            <div className={`pb-8 pt-2 ${index === stages.length - 1 ? "pb-0" : ""}`}>
                              <p className={`font-bold transition-colors ${isCurrent ? "text-base text-slate-900 dark:text-white" : isDone ? "text-emerald-700 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500"}`}>{t(stage.labelKey)}</p>
                              {isCurrent && <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">{t("currentStepHint")}</p>}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                    {isComplete && (
                      <div className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-center dark:border-emerald-900 dark:bg-emerald-950/30">
                        <p className="font-extrabold text-emerald-800 dark:text-emerald-300">🎉 {t("orderCompleteTitle")}</p>
                        <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-400">{t("orderCompleteThanks")}</p>
                        <div className="mx-auto mt-4 max-w-md border-t border-emerald-200 pt-3 text-left text-sm dark:border-emerald-900">
                          <div className="flex justify-between gap-3 py-1">
                            <span className="text-emerald-800/80 dark:text-emerald-300/80">{payment.isPaidInFull ? t("paidInFullLabel") : `${t("paidBeforeLabel")} (${payment.paidPercent}%)`}</span>
                            <span className="shrink-0 font-bold text-emerald-900 dark:text-emerald-200">{(payment.isPaidInFull ? payment.total : payment.amountPaidNow).toLocaleString()} ETB</span>
                          </div>
                          {!payment.isPaidInFull && (
                            <div className="flex justify-between gap-3 py-1">
                              <span className="text-emerald-800/80 dark:text-emerald-300/80">{t("paidAtFulfillmentLabel")} ({payment.remainingPercent}%)</span>
                              <span className="shrink-0 font-bold text-emerald-900 dark:text-emerald-200">{payment.balanceDue.toLocaleString()} ETB</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {Number(order.balance_due) > 0 && !isRejected && !isComplete && (
                  <div className="border-t border-amber-100 bg-amber-50/80 px-6 py-5 dark:border-amber-900/50 dark:bg-amber-950/20 sm:px-8">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">{t("balanceDueLabel")}</p>
                    <p className="mt-1 text-2xl font-black text-amber-800 dark:text-amber-300">{Number(order.balance_due).toLocaleString()} ETB</p>
                    <p className="mt-1 text-xs text-amber-800/70 dark:text-amber-400/70">{t("balanceDueDesc")}</p>
                  </div>
                )}

                <section className="border-t border-slate-100 px-6 py-6 dark:border-slate-800 sm:px-8">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{t("itemsOrdered")}</h2>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{items.length} {items.length === 1 ? "item" : "items"}</span>
                  </div>
                  {items.length ? (
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {items.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{item.product_name} <span className="text-slate-400">× {item.qty}</span></span>
                          <span className="shrink-0 text-sm font-bold">{Number(item.price).toLocaleString()} ETB</span>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="text-sm text-slate-500">—</p>}
                </section>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
