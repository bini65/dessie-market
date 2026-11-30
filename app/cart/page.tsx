"use client";

import { useLanguage } from "../context/LanguageContext";
import { useCart } from "../context/CartContext";
import Link from "next/link";
import ContactSupport from "../components/ContactSupport";

export default function CartPage() {
  const { t } = useLanguage();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartTotal,
  } = useCart();

  const formatPrice = (price: number) =>
    Number(price).toLocaleString("en-ET");

  return (
    <main className="min-h-screen bg-[#f7f9f7] dark:bg-transparent pb-32 text-gray-900 dark:text-gray-100 transition-colors">

      {/* HEADER */}
      <section className="bg-[#064e3b] px-4 pb-10 pt-8 text-white md:pb-14 md:pt-12">
        <div className="mx-auto max-w-6xl">

          {/* UPGRADED BACK BUTTON */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20 hover:scale-105"
          >
            <span className="text-lg">←</span>
            {t("continueShopping")}
          </Link>

          <div className="mt-7 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[3px] text-amber-400">
                DESSIE MARKET
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">
                {t("myCart")}
              </h1>

              <p className="mt-2 text-sm text-emerald-100/80">
              {t("favPlace")}
              </p>
            </div>

            <div className="hidden h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/10 text-4xl sm:flex">
              🛍️
            </div>
          </div>

          <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-bold">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
          {cart.length} {cart.length === 1 ? t("itemInCart") : t("itemsInCart")}
          </div>

        </div>
      </section>

      {/* CART CONTENT */}
      <div className="mx-auto max-w-6xl px-4 pt-7 md:pt-10">

        {cart.length === 0 ? (

          /* EMPTY CART */
          <div className="mx-auto max-w-xl rounded-[2rem] border border-gray-100 bg-white px-6 py-14 text-center shadow-sm sm:py-20">

            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-emerald-50 text-6xl">
              🛒
            </div>

            <h2 className="mt-7 text-2xl font-black">
            {t("emptyCart")}
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-gray-400">
              You haven't added anything yet. Explore our marketplace
              and discover something you love.
            </p>

            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-emerald-700 px-8 py-4 font-extrabold text-white shadow-lg shadow-emerald-700/20 transition hover:-translate-y-1 hover:bg-emerald-800"
            >
            {t("startShopping")}
              <span>→</span>
            </Link>

          </div>

        ) : (

          <div className="grid items-start gap-6 lg:grid-cols-[1fr_350px]">

            {/* PRODUCT LIST */}
            <section>

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black">
                    {t("cartItems")}
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    {t("reviewSelected")}
                  </p>
                </div>

                <span className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                  {cart.length} {t("products")}
                </span>
              </div>

              <div className="space-y-4">

                {cart.map((item) => (

                  <article
                    key={item.id}
                    className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
                  >

                    <div className="flex gap-4">

                      {/* UPGRADED REAL PRODUCT IMAGE */}
                      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-emerald-50 sm:h-28 sm:w-28">
  {item.image_urls?.[0] ? (
    <img
      src={item.image_urls[0]}
      alt={item.name_en}
      className="h-full w-full object-cover"
    />
  ) : (
    <div className="flex h-full items-center justify-center text-4xl">
      🛍️
    </div>
  )}
</div>

                      {/* PRODUCT INFORMATION */}
                      <div className="min-w-0 flex-1">

                        <div className="flex items-start justify-between gap-2">

                          <div className="min-w-0">
                            <h3 className="line-clamp-2 text-sm font-extrabold text-gray-900 sm:text-base">
                              {item.name_en}
                            </h3>

                            <p className="mt-2 text-xs font-medium text-gray-400">
                              {t("unitPrice")}
                            </p>

                            <p className="mt-1 font-black text-emerald-800">
                              {formatPrice(item.price)} ETB
                            </p>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name_en}`}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-500 hover:text-white"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              className="h-4 w-4"
                            >
                              <path d="M3 6h18" />
                              <path d="M8 6V4h8v2" />
                              <path d="m19 6-1 14H6L5 6" />
                              <path d="M10 11v5M14 11v5" />
                            </svg>
                          </button>

                        </div>

                        {/* QUANTITY AND SUBTOTAL */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                          <div className="flex items-center rounded-xl border border-gray-200 bg-gray-50 p-1">

                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              aria-label="Decrease quantity"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-lg font-bold text-gray-600 transition hover:bg-white hover:text-emerald-700"
                            >
                              −
                            </button>

                            <span className="min-w-9 text-center text-sm font-black">
                              {item.quantity}
                            </span>

                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              aria-label="Increase quantity"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-lg font-bold text-gray-600 transition hover:bg-white hover:text-emerald-700"
                            >
                              +
                            </button>

                          </div>

                          <div className="text-right">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                              Subtotal
                            </p>

                            <p className="text-sm font-black text-gray-900">
                              {formatPrice(item.price * item.quantity)} ETB
                            </p>
                          </div>

                        </div>

                      </div>
                    </div>
                  </article>

                ))}

              </div>

              {/* BACK TO SHOP */}
              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-emerald-700 transition hover:text-emerald-900"
              >
                <span>←</span>
                {t("addMore")}
              </Link>

            </section>

            {/* ORDER SUMMARY */}
            <aside className="lg:sticky lg:top-24">

              <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">

                <div className="bg-[#064e3b] p-6 text-white">
                  <p className="text-xs font-bold uppercase tracking-[2px] text-emerald-200">
                    YOUR ORDER
                  </p>

                  <h2 className="mt-2 text-2xl font-black">
                    {t("orderSummary")}
                  </h2>
                </div>

                <div className="space-y-5 p-6">

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      {t("products")}
                    </span>
                    <span className="font-bold">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      {t("subtotal")}
                    </span>
                    <span className="font-bold">
                    {formatPrice(cartTotal)} {t("etb")}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      Delivery
                    </span>
                    <span className="font-bold text-gray-400">
                      {t("deliveryCalc")}
                    </span>
                  </div>

                  <div className="border-t border-dashed border-gray-200 pt-5">

                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-gray-700">
                      {t("total")}
                      </span>

                      <div className="text-right">
                        <p className="text-2xl font-black text-emerald-800">
                          {formatPrice(cartTotal)}
                        </p>
                        <p className="text-xs font-semibold text-gray-400">
                          Ethiopian Birr (ETB)
                        </p>
                      </div>
                    </div>

                  </div>

                  <Link
                    href="/cart/checkout"
                    className="flex w-full items-center justify-center gap-3 rounded-2xl bg-emerald-700 py-4 font-extrabold text-white shadow-lg shadow-emerald-700/20 transition hover:-translate-y-1 hover:bg-emerald-800"
                  >
                    {t("proceedCheckout")}
                    <span className="text-xl">→</span>
                  </Link>

                  <div className="flex items-center justify-center gap-2 text-center text-xs text-gray-400">
                    <span>🔒</span>
                    {t("secureCheckout")}
                  </div>

                </div>
              </div>

              {/* SHOPPING BENEFITS */}
              <div className="mt-4 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">

                <div className="flex items-center gap-3">
                  <span className="text-2xl">🛡️</span>
                  <div>
                    <p className="text-sm font-extrabold">
                      {t("shopConfidence")}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {t("shoppingMatters")}
                    </p>
                  </div>
                </div>

              </div>

            </aside>

          </div>

        )}

      </div>
            <ContactSupport />
    </main>
  );
}