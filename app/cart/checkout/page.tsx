
"use client";

import { useLanguage } from "../../context/LanguageContext";
import { useState, useEffect, type FormEvent } from "react";
import { useCart } from "../../context/CartContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import ContactSupport from "../../components/ContactSupport";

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

  // Payment screenshot
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const formatPrice = (price: number) =>
    Number(price).toLocaleString("en-ET");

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

  // Validate selected screenshot
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      alert("Please select an image file.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert("Your screenshot must be smaller than 5MB.");
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  // Submit order
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (!file) {
      alert("Please upload your payment screenshot.");
      return;
    }

    if (deliveryType === "delivery" && !address.trim()) {
      alert("Please enter your delivery address.");
      return;
    }

    setLoading(true);

    try {
      // 1. Upload payment screenshot
      const fileExt =
        file.name.split(".").pop()?.toLowerCase() || "png";

      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("payment-screenshots")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage
        .from("payment-screenshots")
        .getPublicUrl(fileName);

      // 2. Generate tracking code
      const trackCode = `DS-${Math.floor(
        100000 + Math.random() * 900000
      )}`;

      // 3. Save order to database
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
          user_id: currentUser ? currentUser.id : null, // <--- THIS IS NEW
          status: "payment_submitted",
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

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // 5. Save tracking code locally
      localStorage.setItem("lastTrackCode", trackCode);

      // 6. Notify Telegram
      // An unsuccessful notification does not cancel a saved order.
      try {
        const telegramResponse = await fetch("/api/telegram", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            trackCode,
            customerName: name,
            phone,
            deliveryType,
            address,
            total: cartTotal,
            screenshotUrl: publicUrl,
            items: cart.map((item) => ({
              name: item.name_en,
              qty: item.quantity,
            })),
          }),
        });

        if (!telegramResponse.ok) {
          console.error("Telegram notification failed.");
        }
      } catch (telegramError) {
        console.error("Telegram notification error:", telegramError);
      }

          // 7. Complete checkout
      clearCart();

            window.prompt(
        "Order submitted successfully! 🎉\n\nCopy your tracking code below. You will need it to check your status:", 
        trackCode
      );

      // If they are NOT logged in, ask them if they want to create an account
      if (!currentUser) {
        const wantAccount = window.confirm(
          "Would you like to create an account to track your orders easily?"
        );

        if (wantAccount) {
          router.push("/signup");
        } else {
          router.push("/");
        }
      } else {
        // If they ARE already logged in, send them straight to their orders
        router.push("/my-orders");
      }
    } catch (error: unknown) {
      console.error("Checkout error:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong.";

      alert("Unable to complete your order: " + message);
    } finally {
      setLoading(false);
    }
  };

  // Empty cart
  if (cart.length === 0) {
    return (
     <main className="min-h-screen bg-[#f5f8f5] dark:bg-transparent pb-24 text-gray-900 dark:text-gray-100 transition-colors">
        <div className="w-full max-w-md rounded-[2rem] border border-gray-100 bg-white p-8 text-center shadow-xl sm:p-12">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-50 text-5xl">
            🛒
          </div>

          <h1 className="text-2xl font-black text-gray-900">
            Your cart is empty
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Looks like you haven't added anything to your shopping bag yet.
            Explore Dessie Market and discover something you love!
          </p>

          <Link
            href="/"
            className="mt-8 inline-flex w-full items-center justify-center rounded-2xl bg-emerald-700 px-6 py-4 font-bold text-white shadow-lg transition hover:bg-emerald-800"
          >
            Explore Marketplace →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f8f5] pb-24 text-gray-900">

      {/* HERO HEADER */}
      <section className="relative overflow-hidden bg-[#064e3b] px-4 pb-12 pt-8 text-white md:pb-16 md:pt-12">

        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-6xl">

          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-bold backdrop-blur transition hover:bg-white/20"
          >
           {t("backToCart")}
          </Link>

          <div className="mt-9">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-4 py-2 text-xs font-bold uppercase tracking-widest text-amber-300">
              <span>✦</span>
              {t("secureCheckout")}
            </div>

            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">
              {t("completeOrder")}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-100 md:text-base">
              You're just a few steps away from receiving your order.
              Enter your details and submit your payment confirmation.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3 text-xs font-semibold text-emerald-100">
              <span className="rounded-full bg-white/10 px-4 py-2">
              {t("customerDetails")}
              </span>
              <span className="rounded-full bg-white/10 px-4 py-2">
                ✓ Payment proof
              </span>
              <span className="rounded-full bg-white/10 px-4 py-2">
                ✓ Order confirmation
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CHECKOUT CONTENT */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-7 px-4 pt-8 lg:grid-cols-[1fr_380px] lg:gap-8 lg:pt-12">

        {/* LEFT: CHECKOUT FORM */}
        <form
          onSubmit={handleSubmit}
          className="min-w-0 space-y-6"
        >

          {/* CUSTOMER DETAILS */}
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">

            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-xl text-emerald-800">
                👤
              </div>

              <div>
                <h2 className="text-lg font-black sm:text-xl">
                  {t("customerDetails")}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Tell us who is placing this order.
                </p>
              </div>
            </div>

            <div className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-bold text-gray-700">
                  {t("fullName")}
                </label>

                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-gray-700">
                  {t("phoneNumber")}
                </label>

                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t("phonePlaceholder")}
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />

                <p className="mt-2 text-xs text-gray-400">
                  We'll use this number to contact you about your order.
                </p>
              </div>

            </div>
          </section>

          {/* DELIVERY METHOD */}
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">

            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-xl">
                📦
              </div>

              <div>
                <h2 className="text-lg font-black sm:text-xl">
                  {t("deliveryMethod")}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Choose how you want to receive your order.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">

              <label
                className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 p-5 text-center transition ${
                  deliveryType === "delivery"
                    ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                    : "border-gray-100 bg-gray-50 hover:border-emerald-200"
                }`}
              >
                <input
                  type="radio"
                  name="delivery"
                  value="delivery"
                  checked={deliveryType === "delivery"}
                  onChange={(e) => setDeliveryType(e.target.value)}
                  className="sr-only"
                />

                <span className="text-3xl">🛵</span>

                <span className="font-bold">{t("delivery")}</span>

                <span className="text-xs text-gray-500">
                  {t("bringIt")}
                </span>
              </label>

              <label
                className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 p-5 text-center transition ${
                  deliveryType === "pickup"
                    ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                    : "border-gray-100 bg-gray-50 hover:border-emerald-200"
                }`}
              >
                <input
                  type="radio"
                  name="delivery"
                  value="pickup"
                  checked={deliveryType === "pickup"}
                  onChange={(e) => setDeliveryType(e.target.value)}
                  className="sr-only"
                />

                <span className="text-3xl">🏪</span>

                <span className="font-bold">{t("pickup")}</span>

                <span className="text-xs text-gray-500">
                  {t("collectIt")}
                </span>
              </label>

            </div>

            {deliveryType === "delivery" && (
              <div className="mt-6">
                <label className="mb-2 block text-sm font-bold text-gray-700">
                  {t("deliveryAddress")}
                </label>

                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t("addressPlaceholder")}
                  className="w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>
            )}

            {deliveryType === "pickup" && (
              <div className="mt-5 rounded-2xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
                <strong>{t("pickupSelected")}</strong>
                Your order details will be saved for pickup arrangements.
              </div>
            )}

          </section>

          {/* PAYMENT INFORMATION */}
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">

            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-xl">
                💳
              </div>

              <div>
                <h2 className="text-lg font-black sm:text-xl">
                  {t("paymentInfo")}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {t("paymentSubtitle")}
                </p>
              </div>
            </div>

            {/* TOTAL TO TRANSFER */}
            <div className="mb-6 overflow-hidden rounded-2xl bg-[#064e3b] p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">
              {t("totalToTransfer")}
              </p>

              <div className="mt-3 flex items-end justify-between gap-3">
                <h3 className="text-3xl font-black sm:text-4xl">
                  {formatPrice(cartTotal)}
                </h3>

                <span className="pb-1 text-sm font-bold text-amber-300">
                  ETB
                </span>
              </div>

              <p className="mt-3 text-xs text-emerald-100">
                {t("transferExact")}
              </p>
            </div>

                      {/* BANK ACCOUNTS */}
            <div className="space-y-3">

              {/* TELEBIRR */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
                <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">{t("telebirr")}</p>
                  <p className="text-[10px] text-blue-600 font-semibold mb-1">Account Name: Biniyam Solomon</p>
                  <p className="text-lg font-black text-blue-950">0927445254</p>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText("0927445254");
                    alert("Telebirr number copied!");
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm hover:bg-blue-600 hover:text-white transition"
                  title="Copy Number"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                </button>
              </div>

              {/* CBE */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">{t("cbe")}</p>
                <p className="text-[10px] text-emerald-600 font-semibold mb-1">{t("accountName")}: Miss Tihtna Abebe</p>
                  <p className="text-lg font-black text-emerald-950">1000737204301</p>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText("1000737204301");
                    alert("CBE account number copied!");
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm hover:bg-emerald-600 hover:text-white transition"
                  title="Copy Number"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                </button>
              </div>

            </div>

            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            <strong>{t("important")}:</strong> After transferring your payment,
              take a screenshot of the successful transaction and upload it below.
            </div>

            {/* SCREENSHOT UPLOAD */}
            <div className="mt-7">

              <label className="mb-3 block text-sm font-bold text-gray-800">
              {t("paymentScreenshot")}
                <span className="ml-1 text-red-500">*</span>
              </label>

              {!previewUrl ? (

                <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 px-5 py-10 text-center transition hover:border-emerald-500 hover:bg-emerald-50">

                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm transition group-hover:scale-110">
                    📸
                  </div>

                  <p className="font-bold text-emerald-900">
                  {t("uploadPrompt")}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    Tap here to select your payment image
                  </p>

                  <span className="mt-4 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white transition group-hover:bg-emerald-800">
                  {t("chooseImage")}
                  </span>

                  <p className="mt-3 text-[11px] text-gray-400">
                  {t("supportedFormats")}
                  </p>

                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={handleFileChange}
                    className="sr-only"
                  />

                </label>

              ) : (

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">

                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-emerald-900">
                        {t("screenshotSelected")}
                      </p>

                      <p className="mt-1 max-w-[220px] truncate text-xs text-gray-500">
                        {file?.name}
                      </p>
                    </div>

                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                      {t("ready")}
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white p-2">
                    <img
                      src={previewUrl}
                      alt="Payment screenshot preview"
                      className="mx-auto max-h-96 w-full rounded-lg object-contain"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">

                    <label className="flex cursor-pointer items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800">
                      {t("replaceImage")}

                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      className="rounded-xl bg-red-100 px-5 py-3 text-sm font-bold text-red-700 transition hover:bg-red-200"
                    >
                    {t("remove")}
                    </button>

                  </div>
                </div>

              )}

            </div>
          </section>

          {/* SUBMIT ORDER */}
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">

            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black">
                {t("readyToOrder")}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  {t("reviewDetails")}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">
                🎁
              </div>
            </div>

            <div className="mb-6 flex items-center justify-between border-t border-gray-100 pt-5">
              <span className="font-bold text-gray-600">
                {t("totalPayment")}
              </span>

              <span className="text-2xl font-black text-emerald-800">
                {formatPrice(cartTotal)} ETB
              </span>
            </div>

            <button
              disabled={loading || !file}
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-emerald-700 px-6 py-4 font-black text-white shadow-lg shadow-emerald-700/20 transition hover:-translate-y-1 hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-none disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  {t("processingOrder")}
                </>
              ) : (
                <>
                  {t("confirmPlaceOrder")}
                  <span className="text-xl">→</span>
                </>
              )}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-gray-400">
              {t("termsSubmit")}
            </p>

          </section>

        </form>

        {/* RIGHT: ORDER SUMMARY */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">

          <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">

            <div className="bg-[#064e3b] p-6 text-white">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">
                {t("yourShoppingBag")}
              </p>

              <h2 className="mt-2 text-2xl font-black">
                {t("orderSummary")}
              </h2>

              <p className="mt-1 text-sm text-emerald-100">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} {t("itemsInCart")}
              </p>
            </div>

            <div className="space-y-5 p-5">

              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4"
                >

                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gray-100">

                    {item.image_urls?.[0] ? (
                      <img
                        src={item.image_urls[0]}
                        alt={item.name_en}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl">🛍️</span>
                    )}

                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-bold text-gray-900">
                      {item.name_en}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {t("quantity")}: {item.quantity}
                    </p>

                    <p className="mt-2 font-black text-emerald-800">
                      {formatPrice(Number(item.price) * item.quantity)} ETB
                    </p>
                  </div>

                </div>
              ))}

            </div>

            <div className="border-t border-gray-100 bg-gray-50 p-5">

              <div className="flex justify-between text-sm text-gray-500">
                <span>{t("subtotal")}</span>
                <span>{formatPrice(cartTotal)} ETB</span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-gray-500">
                <span>{t("delivery")}</span>
                <span className="font-semibold text-gray-700">
                  {t("toBeConfirmed")}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-5">
                <span className="font-black text-gray-900">
                  {t("total")}
                </span>

                <span className="text-xl font-black text-emerald-800">
                {formatPrice(cartTotal)} {t("etb")}
                </span>
              </div>

              <p className="mt-3 text-[11px] leading-5 text-gray-400">
                {t("deliveryNote")}
              </p>

            </div>
          </section>

          {/* TRUST INFORMATION */}
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">

            <h3 className="font-black text-gray-900">
            {t("shoppingConfidence")}
            </h3>

            <div className="mt-5 space-y-4">

              <div className="flex gap-3">
                <span className="text-xl">🔒</span>
                <div>
                  <p className="text-sm font-bold">{t("secureSubmission")}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {t("secureSubmissionDesc")}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="text-xl">📦</span>
                <div>
                  <p className="text-sm font-bold">{t("orderTracking")}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {t("orderTrackingDesc")}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="text-xl">💬</span>
                <div>
                  <p className="text-sm font-bold">{t("customerSupport")}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {t("customerSupportDesc")}
                  </p>
                </div>
              </div>

            </div>
          </section>

        </aside>

      </div>

      {/* CONTACT SUPPORT */}
      <div className="mx-auto mt-10 max-w-6xl px-4">
        <ContactSupport />
      </div>

    </main>
  );
}
