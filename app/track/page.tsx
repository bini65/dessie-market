"use client";

import { useLanguage } from "../context/LanguageContext";
import { useState } from "react";
import { supabase } from "../lib/supabase";
import Link from "next/link";
import ContactSupport from "../components/ContactSupport";

export default function TrackPage() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setError("");
    setOrders([]);
    setSearched(true);

    const isCode = searchQuery.toUpperCase().startsWith("DS-");
    
    let query = supabase.from("orders").select("*, order_items(*)");
    
    if (isCode) {
      query = query.eq("track_code", searchQuery.trim().toUpperCase());
    } else {
      query = query.eq("phone", searchQuery.trim());
    }

    const { data, error } = await query.order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      setError(t("noOrdersFound"));
    } else {
      setOrders(data);
    }
    setLoading(false);
  };

  return (
   <main className="min-h-screen bg-[#f7f9f7] dark:bg-transparent pb-32 transition-colors">
      
      {/* HEADER */}
      <section className="bg-[#064e3b] px-4 pb-12 pt-10 text-white rounded-b-[3rem] shadow-lg">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/10 text-4xl shadow-xl backdrop-blur-md">
            🔍
          </div>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{t("trackOrderTitle")}</h1>
          <p className="mt-3 text-sm text-emerald-100">
           {t("trackOrderSubtitle")}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-2xl px-4 -mt-8 relative z-10">
        
        {/* SEARCH BOX */}
        <div className="rounded-3xl bg-white p-4 shadow-xl border border-gray-100">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <input 
              type="text" 
              placeholder={t("searchPlaceholderTrack")} 
              className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-5 py-4 text-sm font-medium outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button 
              disabled={loading} 
              type="submit" 
              className="rounded-xl bg-emerald-700 px-8 py-4 font-bold text-white shadow-md transition hover:bg-emerald-800 disabled:bg-gray-400"
            >
              {loading ? t("searching") : t("trackBtn")}
            </button>
          </form>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-5 text-center text-red-600 border border-red-100 font-semibold">
            {error}
          </div>
        )}

        {/* ORDER RESULTS */}
        {orders.length > 0 && (
          <div className="mt-8 space-y-6">
            <h2 className="text-xl font-black text-gray-900 px-2">{t("yourResults")}</h2>
            
            {orders.map((order) => (
              <div key={order.id} className="overflow-hidden rounded-3xl bg-white shadow-sm border border-gray-100">
                
                {/* STATUS HEADER */}
                <div className={`p-5 text-white flex justify-between items-center ${
                  order.status === 'approved' ? 'bg-emerald-600' : 
                  order.status === 'rejected' ? 'bg-red-600' : 
                  'bg-amber-500'
                }`}>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider opacity-80">{t("orderStatus")}</p>
                    <p className="text-xl font-black">
                      {order.status === 'approved' ? t("completed") : 
                       order.status === 'rejected' ? t("rejected") : t("inProcess")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold uppercase tracking-wider opacity-80">{t("trackingCode")}</p>
                    <p className="font-mono text-lg font-bold">{order.track_code}</p>
                  </div>
                </div>

                {/* ORDER DETAILS */}
                <div className="p-6">
                  <div className="flex justify-between border-b border-gray-100 pb-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-400 font-bold">{t("customerLabel")}</p>
                      <p className="font-semibold text-gray-800">{order.customer_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400 font-bold">{t("dateLabel")}</p>
                      <p className="font-semibold text-gray-800">{new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 font-bold mb-3">{t("itemsOrdered")}</p>
                  <ul className="space-y-3">
                    {order.order_items.map((item: any) => (
                      <li key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                        <span className="font-semibold text-gray-700">{item.product_name} <span className="text-gray-400 text-sm">x{item.qty}</span></span>
                        <span className="font-bold text-gray-900">{item.price} {t("etb")}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 border-t border-gray-100 pt-4 flex justify-between items-center">
                    <span className="font-black text-gray-900">Total</span>
                    <span className="font-black text-emerald-800 text-xl">{order.total} {t("etb")}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!searched && !loading && (
          <div className="mt-12 text-center text-gray-400">
            <p className="text-4xl mb-3">📦</p>
            <p className="font-semibold">{t("trackingResultsDesc")}</p>
          </div>
        )}

      </div>

      <ContactSupport />
    </main>
  );
}