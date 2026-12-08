"use client";

import { useLanguage } from "../context/LanguageContext";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ContactSupport from "../components/ContactSupport";

export default function MyOrdersPage() {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchUserAndOrders() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUser(user);

      const { data } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (data) setOrders(data);
      setLoading(false);
    }
    fetchUserAndOrders();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const displayName = user?.user_metadata?.full_name || "Customer";
  const contactInfo = user?.email?.replace("phone_", "").split("@")[0] || "";

  const getCustomerLevel = (count: number) => {
    if (count >= 10) return { name: "Gold VIP", icon: "👑", color: "text-amber-500 bg-amber-50 border-amber-200" };
    if (count >= 5) return { name: "Silver Member", icon: "🥈", color: "text-gray-500 bg-gray-100 border-gray-300" };
    if (count >= 1) return { name: "Bronze Member", icon: "🥉", color: "text-orange-600 bg-orange-50 border-orange-200" };
    return { name: "New Customer", icon: "✨", color: "text-emerald-600 bg-emerald-50 border-emerald-200" };
  };

  const level = getCustomerLevel(orders.length);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-emerald-700 font-bold">{t("searching")}</div>;

  return (
    <main className="min-h-screen bg-[#f7f9f7] dark:bg-transparent pb-32 transition-colors">
      
      {/* PROFILE HEADER */}
      <section className="bg-[#064e3b] px-4 pb-16 pt-10 text-white rounded-b-[3rem]">
        <div className="mx-auto max-w-4xl flex flex-col items-center text-center">
          
          <div className="relative mb-4">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-800 border-4 border-emerald-600 shadow-2xl text-4xl">
              👤
            </div>
            <div className={`absolute -bottom-2 -right-2 rounded-full px-3 py-1 text-xs font-bold border-2 border-[#064e3b] ${level.color}`}>
              {level.icon} {level.name}
            </div>
          </div>
          
          <h1 className="text-3xl font-black">Hi, {displayName}!</h1>
          <p className="text-emerald-200 mt-2 text-sm font-mono">{contactInfo}</p>
          <p className="text-emerald-200 mt-2 text-xs">{t("welcomeAccount")}</p>
          
          <div className="mt-6 flex gap-3">
            <Link href="/settings" className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-bold backdrop-blur-md transition hover:bg-white/20">
              ⚙️ {t("settingsTitle")}
            </Link>
            <button onClick={handleLogout} className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-bold backdrop-blur-md transition hover:bg-red-500/80">
              {t("logout")}
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 -mt-8 relative z-10">
        
        {/* QUICK ACTIONS GRID */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Link href="/track" className="bg-white dark:bg-gray-900 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center gap-3 hover:-translate-y-1 transition">
            <span className="text-3xl">🔍</span>
            <span className="font-bold text-gray-800 dark:text-gray-200">{t("trackOrderBtn")}</span>
          </Link>
          <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center gap-3">
            <span className="text-3xl">🎁</span>
            <span className="font-bold text-gray-800 dark:text-gray-200 text-center">{t("totalOrders")}: {orders.length}</span>
          </div>
        </div>

        {/* ORDER HISTORY */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-gray-900 dark:text-white">{t("orderHistory")}</h2>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 p-10 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 text-center">
              <div className="text-5xl mb-4">🛍️</div>
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">{t("noOrdersYet")}</h3>
              <p className="text-gray-500 text-sm mt-2 mb-6">{t("noOrdersDesc")}</p>
              <Link href="/" className="bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-800 transition">
                {t("startShoppingBtn")}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-white dark:bg-gray-900 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition">
                  
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-black text-lg text-gray-900 dark:text-white">{order.track_code}</span>
                    
                    {/* REAL STATUS BADGE */}
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      order.status === 'delivered' || order.status === 'picked_up' ? 'bg-emerald-100 text-emerald-700' : 
                      order.status === 'rejected' ? 'bg-red-100 text-red-700' : 
                      order.status === 'out_for_delivery' || order.status === 'ready_for_pickup' ? 'bg-blue-100 text-blue-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {order.status === 'payment_submitted' ? t("stage1") :
                       order.status === 'payment_confirmed' ? t("stage2") :
                       order.status === 'preparing' ? t("stage3") :
                       order.status === 'out_for_delivery' ? t("stage4") :
                       order.status === 'ready_for_pickup' ? t("stage4Pickup") :
                       order.status === 'delivered' ? t("stage5") :
                       order.status === 'picked_up' ? t("stage5Pickup") :
                       order.status === 'rejected' ? t("rejected") :
                       t("inProcess")}
                    </span>
                  </div>
                  
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">{new Date(order.created_at).toLocaleDateString()}</p>
                  
                  <ul className="space-y-2 mb-4">
                    {order.order_items.map((item: any) => (
                      <li key={item.id} className="flex justify-between text-sm">
                        <span className="text-gray-700 dark:text-gray-300">{item.product_name} (x{item.qty})</span>
                        <span className="font-semibold text-gray-900 dark:text-white">{item.price} {t("etb")}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <div className="border-t border-gray-100 dark:border-gray-800 pt-3 flex justify-between items-center">
                    <span className="font-bold text-gray-600 dark:text-gray-400">{t("total")}</span>
                    <span className="font-black text-emerald-800 dark:text-emerald-400 text-lg">{order.total} {t("etb")}</span>
                  </div>

                  {/* BALANCE DUE (If applicable) */}
                  {order.balance_due > 0 && order.status !== 'rejected' && (
                    <div className="mt-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl p-3 flex justify-between items-center">
                      <span className="text-xs font-bold text-amber-800 dark:text-amber-500">{t("balanceDueLabel")}</span>
                      <span className="font-black text-amber-700">{Number(order.balance_due).toLocaleString()} {t("etb")}</span>
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      <ContactSupport />
    </main>
  );
}