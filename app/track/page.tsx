"use client";

import { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { supabase } from "../lib/supabase";
import Link from "next/link";

const stages = [
  { key: "payment_submitted", labelKey: "stage1", icon: "📝" },
  { key: "payment_confirmed", labelKey: "stage2", icon: "💳" },
  { key: "preparing", labelKey: "stage3", icon: "📦" },
  { key: "out_for_delivery", labelKey: "stage4", icon: "🛵" },
  { key: "delivered", labelKey: "stage5", icon: "✅" },
];

const pickupStages = [
  { key: "payment_submitted", labelKey: "stage1", icon: "📝" },
  { key: "payment_confirmed", labelKey: "stage2", icon: "💳" },
  { key: "preparing", labelKey: "stage3", icon: "📦" },
  { key: "ready_for_pickup", labelKey: "stage4Pickup", icon: "🏪" },
  { key: "picked_up", labelKey: "stage5Pickup", icon: "✅" },
];

export default function TrackPage() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setSearched(true);

    // We search by track code OR phone number (keeping your request)
    const isCode = searchQuery.toUpperCase().startsWith("DS-");

    let query = supabase.from("orders").select("*, order_items(*)");

    if (isCode) {
      query = query.eq("track_code", searchQuery.trim().toUpperCase());
    } else {
      // Trim the phone number to remove any accidental spaces
      query = query.eq("phone", searchQuery.trim());
    }

    const { data } = await query.order("created_at", { ascending: false });
    if (data) setOrders(data);
    setLoading(false);
  };

      const getCurrentStageIndex = (status: string, isPickup: boolean) => {
    const list = isPickup ? pickupStages : stages;
    
    // If the order is delivered or picked up, mark all stages as done
    if (status === "delivered" || status === "picked_up") return list.length - 1;

    // Find the exact index of the current status
    const index = list.findIndex((s) => s.key === status);
    
    // If we find it, return the index. If not, default to 0.
    return index === -1 ? 0 : index;
  };

  return (
    <main className="min-h-screen bg-[#faf8f4] pb-32 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      {/* HEADER */}
      <section className="bg-[#064e3b] px-4 pb-12 pt-10 text-white rounded-b-[2rem]">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-black tracking-tight">{t("trackOrderTitle")}</h1>
          <p className="mt-3 text-sm text-emerald-100">{t("trackOrderSubtitle")}</p>
        </div>
      </section>

      <div className="mx-auto max-w-2xl px-4 -mt-8">
        {/* SEARCH BOX */}
        <div className="rounded-3xl bg-white dark:bg-gray-900 p-4 shadow-xl border border-gray-100 dark:border-gray-800">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="DS-123456 or 0912345678"
              className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-3 text-sm outline-none focus:border-emerald-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              disabled={loading}
              type="submit"
              className="rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-800"
            >
              {loading ? "..." : t("trackBtn")}
            </button>
          </form>
        </div>

        {/* RESULTS */}
        {searched && !loading && orders.length === 0 && (
          <div className="mt-8 text-center text-gray-500">{t("noOrdersFound")}</div>
        )}

        {orders.map((order) => {
          const isPickup = order.delivery_type === "pickup";
          const stageList = isPickup ? pickupStages : stages;
          const currentStage = getCurrentStageIndex(order.status, isPickup);
          const isRejected = order.status === "rejected";

          return (
           <div key={`${order.id}-${order.status}`} className="mt-8 rounded-3xl bg-white dark:bg-gray-900 shadow-lg overflow-hidden border border-gray-100 dark:border-gray-800">
              
              {/* STATUS HEADER */}
              <div className={`p-6 text-white ${isRejected ? "bg-red-600" : "bg-emerald-700"}`}>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider opacity-80">{t("orderStatus")}</p>
                    <p className="text-xl font-black mt-1">
                      {isRejected 
                        ? t("rejected") 
                        : stageList[currentStage]?.labelKey 
                          ? t(stageList[currentStage].labelKey as any) 
                          : t("inProcess")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold uppercase tracking-wider opacity-80">Code</p>
                    <p className="font-mono text-lg font-bold">{order.track_code}</p>
                  </div>
                </div>
              </div>

              {/* TIMELINE */}
              {!isRejected && (
                <div className="p-6 sm:p-8 space-y-6">
                                   {stageList.map((stage, index) => {
                    // If the current index is higher than this stage, it's done
                    const isDone = index < currentStage;
                    // If this is the exact current stage, highlight it
                    const isCurrent = index === currentStage;

                    return (
                      <div key={stage.key} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div 
                            className={`flex h-10 w-10 items-center justify-center rounded-full text-lg transition-all duration-500 ${
                              isDone 
                                ? "bg-emerald-500 text-white shadow-md" 
                                : isCurrent 
                                  ? "bg-amber-400 text-amber-950 ring-4 ring-amber-100 shadow-lg scale-110" 
                                  : "bg-gray-100 text-gray-400 dark:bg-gray-800"
                            }`}
                          >
                            {isDone ? "✓" : stage.icon}
                          </div>
                          {index < stageList.length - 1 && (
                            <div 
                              className={`w-1 h-12 mt-1 transition-colors duration-500 ${
                                isDone ? "bg-emerald-500" : "bg-gray-100 dark:bg-gray-800"
                              }`} 
                            />
                          )}
                        </div>
                        <div className="pt-2">
                          <p 
                            className={`font-bold transition-colors duration-500 ${
                              isCurrent 
                                ? "text-gray-900 dark:text-white text-lg" 
                                : isDone 
                                  ? "text-emerald-700 dark:text-emerald-400" 
                                  : "text-gray-400"
                            }`}
                          >
                            {t(stage.labelKey as any)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* BALANCE DUE */}
              {order.balance_due > 0 && !isRejected && (
                <div className="bg-amber-50 dark:bg-amber-950/20 border-t border-amber-100 dark:border-amber-900/50 p-5">
                  <p className="text-sm font-bold text-amber-900 dark:text-amber-500">{t("balanceDueLabel")}</p>
                  <p className="text-2xl font-black text-amber-700 mt-1">{Number(order.balance_due).toLocaleString()} ETB</p>
                  <p className="text-xs text-amber-700/70 mt-1">{t("balanceDueDesc")}</p>
                </div>
              )}

              {/* ITEMS */}
              <div className="p-6 border-t border-gray-100 dark:border-gray-800">
                <p className="text-xs font-bold text-gray-400 uppercase mb-3">{t("itemsOrdered")}</p>
                <ul className="space-y-2">
                  {order.order_items.map((item: any) => (
                    <li key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-700 dark:text-gray-300">{item.product_name} (x{item.qty})</span>
                      <span className="font-bold">{Number(item.price).toLocaleString()} ETB</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          );
        })}
      </div>
    </main>
  );
}