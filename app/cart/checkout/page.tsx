"use client";

import { useLanguage } from "../../context/LanguageContext";
import { useState, useEffect, type FormEvent } from "react";
import { useCart } from "../../context/CartContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import ContactSupport from "../../components/ContactSupport";

type PaymentPlan = "full" | "deposit10" | "deposit50";
type PaymentBank = "boa" | "awash" | "cbe" | "telebirr";

type SuccessInfo = {
  trackCode: string;
  paidNow: number;
  balance: number;
  percent: number;
  bank: PaymentBank;
};

/* ------------------------------------------------------------------ */
/* Bank logo: put logo files in /public/banks/boa.png and awash.png.  */
/* If the file is missing, a colored badge is shown instead.           */
/* ------------------------------------------------------------------ */
const bankStyles: Record<PaymentBank, { badge: string; short: string; logo: string }> = {
  boa: { badge: "bg-amber-500", short: "BOA", logo: "/banks/boa.png" },
  awash: { badge: "bg-green-500", short: "AWA", logo: "/banks/awash.png" },
  cbe: { badge: "bg-red-500", short: "CBE", logo: "/banks/cbe.jpeg" },
  telebirr: { badge: "bg-blue-500", short: "TEL", logo: "/banks/telebirr.png" },
};

function BankLogo({ bank, size = "h-12 w-12" }: { bank: PaymentBank; size?: string }) {
  const [failed, setFailed] = useState(false);
  const style = bankStyles[bank];

  if (failed) {
    return (
      <span className={`flex ${size} shrink-0 items-center justify-center rounded-xl ${style.badge} text-xs font-black text-white shadow-sm`}>
        {style.short}
      </span>
    );
  }

  return (
    <span className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white p-1.5 shadow-sm`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={style.logo}
        alt={style.short}
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </span>
  );
}

export default function CheckoutPage() {
  const { t } = useLanguage();
  const { cart, cartTotal, clearCart } = useCart();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Check if user is logged in
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUser(data.user);
    });
  }, []);

  const [loading, setLoading] = useState(false);

  // Customer information
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryType, setDeliveryType] = useState("delivery");
  const [address, setAddress] = useState("");

  // Payment state
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>("deposit50");
  const [paymentBank, setPaymentBank] = useState<PaymentBank>("boa");
  const [copiedBank, setCopiedBank] = useState("");
  const [copiedAmount, setCopiedAmount] = useState(false);

  // Payment screenshot
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  // Success screen
  const [success, setSuccess] = useState<SuccessInfo | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  const formatPrice = (price: number) => Number(price).toLocaleString("en-ET");

    const bankAccounts = {
    boa: {
      name: "Biniyam Solomon",
      number: "135852368",
      label: "BOA",
    },
    awash: {
      name: "Biniyam Solomon",
      number: "013351220326200", // Replace with the real Awash account number later
      label: "Awash Bank",
    },
    cbe: {
      name: "Miss Tihtna Abebe",
      number: "1000737204301",
      label: "CBE",
    },
    telebirr: {
      name: "Biniyam Solomon",
      number: "0927445254", // Telebirr phone number
      label: "Telebirr",
    },
  };

  const paymentPercent = paymentPlan === "full" ? 100 : paymentPlan === "deposit10" ? 10 : 50;
  const amountToPayNow = Math.round((cartTotal * paymentPercent) / 100);
  const remainingBalance = cartTotal - amountToPayNow;
  const selectedBank = bankAccounts[paymentBank];

  const plans = [
    { id: "full" as const, percent: 100, title: t("payInFull"), desc: t("payInFullDesc") },
    { id: "deposit10" as const, percent: 10, title: t("deposit10"), desc: t("deposit10Desc") },
    { id: "deposit50" as const, percent: 50, title: t("deposit50"), desc: t("deposit50Desc") },
  ].map((p) => {
    const now = Math.round((cartTotal * p.percent) / 100);
    return { ...p, now, later: cartTotal - now };
  });

  const copyAccountNumber = async () => {
    try {
      await navigator.clipboard.writeText(selectedBank.number);
      setCopiedBank(paymentBank);
      window.setTimeout(() => setCopiedBank(""), 2000);
    } catch {
      alert(t("errCopyFailed"));
    }
  };

  const copyAmount = async () => {
    try {
      await navigator.clipboard.writeText(String(amountToPayNow));
      setCopiedAmount(true);
      window.setTimeout(() => setCopiedAmount(false), 2000);
    } catch {
      alert(t("errCopyFailed"));
    }
  };

  const copyTrackCode = async () => {
    if (!success) return;
    try {
      await navigator.clipboard.writeText(success.trackCode);
      setCodeCopied(true);
      window.setTimeout(() => setCodeCopied(false), 2000);
    } catch {
      alert(t("errCopyFailed"));
    }
  };

  // Generate screenshot preview
  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      alert(t("errNotImage"));
      e.target.value = "";
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      alert(t("errTooLarge"));
      e.target.value = "";
      return;
    }
    setFile(selectedFile);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    if (cart.length === 0) return alert(t("errEmptyCart"));
    if (!file) return alert(t("errNoScreenshot"));
    if (deliveryType === "delivery" && !address.trim()) return alert(t("errNoAddress"));

    setLoading(true);

    try {
      // 1. Upload screenshot
      const fileExt = file.name.split(".").pop()?.toLowerCase() || "png";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from("payment-screenshots").upload(fileName, file);
      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("payment-screenshots").getPublicUrl(fileName);

      // 2. Generate tracking code
      const trackCode = `DS-${Math.floor(100000 + Math.random() * 900000)}`;

      // 3. Save order (with the new payment columns)
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          track_code: trackCode,
          customer_name: name.trim(),
          phone: phone.trim(),
          delivery_type: deliveryType,
          address: deliveryType === "delivery" ? address.trim() : "",
          payment_screenshot_url: publicUrl,
          total: cartTotal,
          user_id: currentUser ? currentUser.id : null,
          status: "payment_submitted",
          payment_plan: paymentPlan,
          payment_bank: paymentBank,
          amount_paid_now: amountToPayNow,
          balance_due: remainingBalance,
          payment_percent: paymentPercent,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 4. Save order products
      const orderItems = cart.map((item) => ({
        order_id: orderData.id,
        product_id: item.id,
        product_name: item.name_en,
        price: item.price,
        qty: item.quantity,
      }));

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
      if (itemsError) throw itemsError;

      // 5. Save tracking code locally
      localStorage.setItem("lastTrackCode", trackCode);

      // 6. Notify Telegram (never blocks the order if it fails)
      try {
        const telegramResponse = await fetch("/api/telegram", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trackCode,
            customerName: name,
            phone,
            deliveryType,
            address,
            total: cartTotal,
            screenshotUrl: publicUrl,
            items: cart.map((item) => ({ name: item.name_en, qty: item.quantity })),
            paymentPlan,
            paymentBank,
            paymentBankLabel: bankAccounts[paymentBank].label,
            amountPaidNow: amountToPayNow,
            balanceDue: remainingBalance,
            paymentPercent,
          }),
        });

        if (!telegramResponse.ok) console.error("Telegram notification failed.");
      } catch (telegramError) {
        console.error("Telegram notification error:", telegramError);
      }

      // 7. Show the success screen, then clear the cart
      setSuccess({
        trackCode,
        paidNow: amountToPayNow,
        balance: remainingBalance,
        percent: paymentPercent,
        bank: paymentBank,
      });
      clearCart();
      window.scrollTo({ top: 0, behavior: "smooth" });
       } catch (error: unknown) {
      console.error("Checkout error:", JSON.stringify(error, null, 2));
      const message =
        typeof error === "object" && error !== null && "message" in error
          ? String((error as { message: unknown }).message)
          : "";
      alert(t("errOrderFailed") + " " + message);
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /* SUCCESS SCREEN (must come before the empty-cart check, because the  */
  /* cart is cleared right after the order is placed)                    */
  /* ------------------------------------------------------------------ */
  if (success) {
    return (
      <main className="min-h-screen bg-[#f5f8f5] dark:bg-transparent pb-24 px-4 pt-10 text-gray-900 dark:text-gray-100 sm:pt-16">
        <div className="mx-auto max-w-xl">
          <div className="overflow-hidden rounded-[2rem] border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#064e3b] to-emerald-700 px-6 py-10 text-center text-white sm:px-10">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl" />
              <div className="relative">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white text-4xl text-emerald-700 shadow-lg">✓</div>
                <h1 className="mt-6 text-2xl font-black sm:text-3xl">{t("orderPlacedTitle")}</h1>
                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-emerald-100">{t("orderPlacedDesc")}</p>
              </div>
            </div>

            <div className="space-y-5 p-6 sm:p-8">
              {/* Tracking code */}
              <div className="rounded-2xl border-2 border-dashed border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20 p-5 text-center">
                <p className="text-xs font-bold text-emerald-800 dark:text-emerald-400">{t("trackingCodeLabel")}</p>
                <p className="mt-2 select-all break-all text-3xl font-black tracking-widest text-emerald-900 dark:text-emerald-300 sm:text-4xl">{success.trackCode}</p>
                <button
                  type="button"
                  onClick={copyTrackCode}
                  className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#064e3b] px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 active:scale-95"
                >
                  {codeCopied ? t("copied") : t("copyCode")}
                </button>
                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{t("saveCodeHint")}</p>
              </div>

              {/* Money summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 p-4">
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{t("youPaidNow")} ({success.percent}%)</p>
                  <p className="mt-2 text-xl font-black text-emerald-900 dark:text-emerald-300">{formatPrice(success.paidNow)} <span className="text-xs">ETB</span></p>
                </div>
                <div className="rounded-2xl bg-amber-50 dark:bg-amber-900/20 p-4">
                  <p className="text-xs font-bold text-amber-800 dark:text-amber-400">{t("payOnDelivery")}</p>
                  <p className="mt-2 text-xl font-black text-amber-900 dark:text-amber-300">{formatPrice(success.balance)} <span className="text-xs">ETB</span></p>
                </div>
              </div>

              {/* Actions */}
              <div className="grid gap-3">
                {/* Change "/track" if your tracking page lives somewhere else */}
                <Link
                  href={`/track?code=${success.trackCode}`}
                  className="flex items-center justify-center rounded-2xl bg-emerald-700 px-6 py-4 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-800"
                >
                  {t("trackOrder")}
                </Link>

                {!currentUser ? (
                  <Link
                    href="/signup"
                    className="flex items-center justify-center rounded-2xl border-2 border-emerald-700 px-6 py-4 text-sm font-bold text-emerald-800 dark:text-emerald-400 transition hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                  >
                    {t("createAccount")}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => router.push("/my-orders")}
                    className="flex items-center justify-center rounded-2xl border-2 border-emerald-700 px-6 py-4 text-sm font-bold text-emerald-800 dark:text-emerald-400 transition hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                  >
                    {t("myOrdersLink")}
                  </button>
                )}

                <Link href="/" className="py-2 text-center text-sm font-bold text-gray-500 dark:text-gray-400 hover:text-emerald-700">
                  {t("continueShopping")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* ------------------------------------------------------------------ */
  /* EMPTY CART                                                          */
  /* ------------------------------------------------------------------ */
  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-[#f5f8f5] dark:bg-transparent pb-24 flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-[2rem] border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 text-center shadow-xl sm:p-12">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-50 dark:bg-emerald-900/20 text-5xl">🛒</div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">{t("cartEmptyTitle")}</h1>
          <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400">{t("cartEmptyDesc")}</p>
          <Link href="/" className="mt-8 inline-flex w-full items-center justify-center rounded-2xl bg-emerald-700 px-6 py-4 font-bold text-white shadow-lg transition hover:bg-emerald-800">
            {t("exploreMarketplace")}
          </Link>
        </div>
      </main>
    );
  }

  /* ------------------------------------------------------------------ */
  /* MAIN CHECKOUT                                                       */
  /* ------------------------------------------------------------------ */
  return (
    <main className="min-h-screen bg-[#f5f8f5] dark:bg-transparent pb-24 text-gray-900 dark:text-gray-100">
      {/* HERO HEADER */}
      <section className="relative overflow-hidden bg-[#064e3b] px-4 pb-12 pt-8 text-white md:pb-16 md:pt-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <Link href="/cart" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-bold backdrop-blur transition hover:bg-white/20">
            ← {t("backToCart")}
          </Link>
          <div className="mt-9">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-4 py-2 text-xs font-bold tracking-widest text-amber-300">
              <span>✦</span> {t("secureCheckout")}
            </div>
            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">{t("completeOrder")}</h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-100 md:text-base">{t("checkoutHeroSubtitle")}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-7 px-4 pt-8 lg:grid-cols-[1fr_380px] lg:gap-8 lg:pt-12">
        <form id="checkout-form" onSubmit={handleSubmit} className="min-w-0 space-y-6">
          {/* CUSTOMER DETAILS */}
          <section className="rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm sm:p-8">
            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-xl">👤</div>
              <div>
                <h2 className="text-lg font-black sm:text-xl">{t("customerDetails")}</h2>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("customerDetailsSub")}</p>
              </div>
            </div>
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">{t("fullName")}</label>
                <input required type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("fullNamePlaceholder")} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">{t("phoneNumber")}</label>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("phonePlaceholder")} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
              </div>
            </div>
          </section>

          {/* DELIVERY METHOD */}
          <section className="rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm sm:p-8">
            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-xl">📦</div>
              <div>
                <h2 className="text-lg font-black sm:text-xl">{t("deliveryMethod")}</h2>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("deliveryMethodSub")}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 p-5 text-center transition ${deliveryType === "delivery" ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20" : "border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800"}`}>
                <input type="radio" value="delivery" checked={deliveryType === "delivery"} onChange={(e) => setDeliveryType(e.target.value)} className="sr-only" />
                <span className="text-3xl">🛵</span>
                <span className="font-bold">{t("delivery")}</span>
              </label>
              <label className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 p-5 text-center transition ${deliveryType === "pickup" ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20" : "border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800"}`}>
                <input type="radio" value="pickup" checked={deliveryType === "pickup"} onChange={(e) => setDeliveryType(e.target.value)} className="sr-only" />
                <span className="text-3xl">🏪</span>
                <span className="font-bold">{t("pickup")}</span>
              </label>
            </div>
            {deliveryType === "delivery" && (
              <div className="mt-6">
                <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">{t("deliveryAddress")}</label>
                <textarea required rows={3} value={address} onChange={(e) => setAddress(e.target.value)} placeholder={t("addressPlaceholder")} className="w-full resize-none rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
              </div>
            )}
          </section>

          {/* FLEXIBLE PAYMENT */}
          <section className="overflow-hidden rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <div className="bg-gradient-to-r from-[#064e3b] to-emerald-800 p-6 text-white sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">💳</div>
                <div>
                  <h2 className="text-xl font-black sm:text-2xl">{t("flexiblePayment")}</h2>
                  <p className="mt-1 text-sm text-emerald-100">{t("paymentSubtitleNew")}</p>
                </div>
              </div>
              <div className="mt-6 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs font-bold tracking-widest text-emerald-100">{t("completeOrderValue")}</p>
                <div className="mt-2 flex items-end gap-2">
                  <span className="text-4xl font-black sm:text-5xl">{formatPrice(cartTotal)}</span>
                  <span className="pb-1 font-bold text-amber-300">ETB</span>
                </div>
              </div>
            </div>

            <div className="space-y-7 p-5 sm:p-8">
              {/* PLAN SELECTION */}
              <div>
                <div className="mb-4">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">{t("choosePlan")}</h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t("planSubtitle")}</p>
                </div>
                <div className="grid gap-3">
                  {plans.map((plan) => {
                    const selected = paymentPlan === plan.id;
                    return (
                      <label
                        key={plan.id}
                        className={`relative flex cursor-pointer gap-4 rounded-2xl border-2 p-4 transition-all sm:p-5 ${
                          selected
                            ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 shadow-md"
                            : "border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-800 hover:border-emerald-200"
                        }`}
                      >
                        <input type="radio" name="paymentPlan" value={plan.id} checked={selected} onChange={() => setPaymentPlan(plan.id)} className="mt-1 h-5 w-5 accent-emerald-700" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-lg font-black text-gray-900 dark:text-white">{plan.title}</span>
                            {plan.id === "deposit50" && (
                              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-black text-amber-800">★ {t("recommended")}</span>
                            )}
                          </div>
                          <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">{plan.desc}</p>
                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs">
                            <span className="font-bold text-emerald-800 dark:text-emerald-400">{t("payNow")}: {formatPrice(plan.now)} ETB</span>
                            <span className="font-semibold text-gray-500 dark:text-gray-400">{t("payLater")}: {formatPrice(plan.later)} ETB</span>
                          </div>
                        </div>
                        <span className="self-start rounded-xl bg-emerald-100 dark:bg-emerald-900/40 px-3 py-2 text-sm font-black text-emerald-800 dark:text-emerald-400">{plan.percent}%</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* BREAKDOWN */}
              <div className="rounded-2xl border border-emerald-100 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/20 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{t("paymentBreakdown")}</p>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{t("basedOnPlan")}</p>
                  </div>
                  <span className="text-2xl">🧾</span>
                </div>
                <div className="mt-5 space-y-3">
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-gray-600 dark:text-gray-400">{t("fullOrderTotal")}</span>
                    <span className="font-bold text-gray-900 dark:text-white">{formatPrice(cartTotal)} ETB</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-bold text-emerald-800 dark:text-emerald-400">{t("payNow")} ({paymentPercent}%)</span>
                    <span className="flex items-center gap-2">
                      <span className="text-lg font-black text-emerald-800 dark:text-emerald-400">{formatPrice(amountToPayNow)} ETB</span>
                      <button type="button" onClick={copyAmount} className="rounded-lg bg-white dark:bg-gray-800 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-400 shadow-sm transition hover:bg-emerald-100">
                        {copiedAmount ? t("copied") : t("copyAmount")}
                      </button>
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-emerald-200 dark:border-emerald-800 pt-3 text-sm">
                    <span className="font-bold text-gray-700 dark:text-gray-300">{t("remainingBalance")}</span>
                    <span className="font-black text-gray-900 dark:text-white">{formatPrice(remainingBalance)} ETB</span>
                  </div>
                </div>
              </div>

              {/* BANK SELECTION */}
              <div>
                <h3 className="text-lg font-black text-gray-900 dark:text-white">{t("selectBank")}</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t("selectBankDesc")}</p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {(["boa", "awash", "cbe", "telebirr"] as const).map((bank) => {
                    const account = bankAccounts[bank];
                    const selected = paymentBank === bank;
                    return (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setPaymentBank(bank)}
                        className={`rounded-2xl border-2 p-4 text-left transition ${
                          selected
                            ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 shadow-md"
                            : "border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-800 hover:border-emerald-200"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <BankLogo bank={bank} />
                          <span className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs ${selected ? "border-emerald-700 bg-emerald-700 text-white" : "border-gray-300"}`}>
                            {selected ? "✓" : ""}
                          </span>
                        </div>
                        <p className="mt-4 text-sm font-black text-gray-900 dark:text-white">{account.label}</p>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("accountNameLabel")}: {account.name}</p>
                        <p className="mt-2 break-all text-lg font-black tracking-wide text-emerald-900 dark:text-emerald-400">{account.number}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Selected account + one-tap copy */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <BankLogo bank={paymentBank} size="h-11 w-11" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-500 dark:text-gray-400">{t("selectedAccount")}</p>
                      <p className="mt-0.5 break-all font-black text-gray-900 dark:text-white">{selectedBank.number}</p>
                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{selectedBank.name} · {selectedBank.label}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={copyAccountNumber}
                    className={`shrink-0 rounded-xl px-5 py-3 text-sm font-bold text-white transition active:scale-95 ${copiedBank === paymentBank ? "bg-emerald-600" : "bg-[#064e3b] hover:bg-emerald-800"}`}
                  >
                    {copiedBank === paymentBank ? t("copied") : t("copyNumber")}
                  </button>
                </div>
              </div>

              {/* IMPORTANT INFO */}
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                <p className="font-black">{t("importantInfo")}</p>
                <p className="mt-1">{t("importantInfoDesc")}</p>
              </div>

              {/* SCREENSHOT UPLOAD */}
              <div>
                <label className="mb-3 block text-sm font-bold text-gray-800 dark:text-gray-200">
                  {t("paymentScreenshot")} <span className="text-red-500">*</span>
                </label>

                {!previewUrl ? (
                  <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/20 px-5 py-10 text-center transition hover:border-emerald-500 hover:bg-emerald-50">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white dark:bg-gray-800 text-3xl shadow-sm transition group-hover:scale-110">📸</div>
                    <p className="font-bold text-emerald-900 dark:text-emerald-400">{t("uploadPrompt")}</p>
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      {t("uploadProof")} {formatPrice(amountToPayNow)} ETB {t("transfer")}
                    </p>
                    <span className="mt-4 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white transition group-hover:bg-emerald-800">{t("chooseImage")}</span>
                    <p className="mt-3 text-[11px] text-gray-400">{t("supportedFormats")}</p>
                    <input type="file" accept="image/*" required onChange={handleFileChange} className="sr-only" />
                  </label>
                ) : (
                  <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 p-4">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-emerald-900 dark:text-emerald-400">{t("screenshotSelected")}</p>
                        <p className="mt-1 max-w-[220px] truncate text-xs text-gray-500 dark:text-gray-400">{file?.name}</p>
                      </div>
                      <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-3 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-400">{t("ready")}</span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={previewUrl} alt="Payment screenshot preview" className="mx-auto max-h-96 w-full rounded-lg object-contain" />
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <label className="flex cursor-pointer items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800">
                        {t("replaceImage")}
                        <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
                      </label>
                      <button type="button" onClick={() => setFile(null)} className="rounded-xl bg-red-100 px-5 py-3 text-sm font-bold text-red-700 transition hover:bg-red-200">
                        {t("remove")}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* SUBMIT (mobile + desktop) */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#064e3b] to-emerald-700 px-6 py-5 text-base font-black text-white shadow-lg shadow-emerald-900/20 transition hover:from-emerald-800 hover:to-emerald-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? t("placingOrder") : `${t("placeOrder")} · ${formatPrice(amountToPayNow)} ETB`}
              </button>
            </div>
          </section>
        </form>

        {/* ORDER SUMMARY SIDEBAR */}
        <aside className="min-w-0">
          <div className="space-y-5 lg:sticky lg:top-6">
            <section className="rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-black">{t("orderSummary")}</h2>

              <ul className="mt-5 divide-y divide-gray-100 dark:divide-gray-800">
                {cart.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-gray-900 dark:text-white">{item.name_en}</p>
                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        {t("qtyLabel")}: {item.quantity} × {formatPrice(item.price)} ETB
                      </p>
                    </div>
                    <span className="shrink-0 font-black text-gray-900 dark:text-white">{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t("fullOrderTotal")}</span>
                  <span className="font-bold">{formatPrice(cartTotal)} ETB</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-emerald-800 dark:text-emerald-400">{t("payNow")} ({paymentPercent}%)</span>
                  <span className="font-black text-emerald-800 dark:text-emerald-400">{formatPrice(amountToPayNow)} ETB</span>
                </div>
                <div className="flex justify-between border-t border-emerald-200 dark:border-emerald-800 pt-3">
                  <span className="font-bold text-gray-700 dark:text-gray-300">{t("payOnDelivery")}</span>
                  <span className="font-black">{formatPrice(remainingBalance)} ETB</span>
                </div>
              </div>

              <button
                type="submit"
                form="checkout-form"
                disabled={loading}
                className="mt-5 hidden w-full items-center justify-center rounded-2xl bg-[#064e3b] px-6 py-4 text-sm font-black text-white shadow-lg transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 lg:flex"
              >
                {loading ? t("placingOrder") : t("placeOrder")}
              </button>
            </section>

            {/* Trust badges */}
            <section className="grid gap-3 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 text-sm shadow-sm">
              <div className="flex items-center gap-3"><span className="text-xl">🔒</span><span className="font-semibold text-gray-700 dark:text-gray-300">{t("trustSecure")}</span></div>
              <div className="flex items-center gap-3"><span className="text-xl">🤝</span><span className="font-semibold text-gray-700 dark:text-gray-300">{t("trustFlexible")}</span></div>
              <div className="flex items-center gap-3"><span className="text-xl">📍</span><span className="font-semibold text-gray-700 dark:text-gray-300">{t("trustTrack")}</span></div>
            </section>

            <ContactSupport />
          </div>
        </aside>
      </div>
    </main>
  );
}