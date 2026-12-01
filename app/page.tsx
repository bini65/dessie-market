
"use client";

import Link from "next/link";
import { useLanguage } from "./context/LanguageContext";
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import { useCart } from "./context/CartContext";

const categories = [
  { name: "All", label: "all", icon: "✨" },
  { name: "Cosmetics", label: "cosmetics", icon: "💄" },
  { name: "Clothes", label: "clothes", icon: "👕" },
  { name: "Bags", label: "bags", icon: "👜" },
  { name: "Shoes", label: "shoes", icon: "👟" },
  { name: "Food", label: "food", icon: "🍎" },
  { name: "Electronics", label: "electronics", icon: "📱" },
  { name: "Home", label: "homeCategory", icon: "🏠" },
  { name: "Accessories", label: "accessories", icon: "⌚" },
];

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const { addToCart } = useCart();
  const { t, language } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*");

      if (data) setProducts(data);
      if (error) console.error("Error fetching products:", error);

      setLoading(false);
    }

    fetchProducts();
  }, []);

     const filteredProducts = products.filter((p) => {
    const searchLower = search.toLowerCase().trim();
    
    const nameEn = (p.name_en || "").toLowerCase();
    const nameAm = (p.name_am || "").toLowerCase();
    const shopName = (p.shop_name || "").toLowerCase();
    const productCategory = (p.category || "").trim().toLowerCase();
    const selectedCategory = activeCategory.trim().toLowerCase();

    const matchesSearch =
      nameEn.includes(searchLower) ||
      nameAm.includes(searchLower) ||
      shopName.includes(searchLower) ||
      productCategory.includes(searchLower);

    const matchesCategory =
      selectedCategory === "all" ||
      productCategory === selectedCategory;

    return matchesSearch && matchesCategory;
  });
  return (
    <main className="min-h-screen bg-[#f7f9f7] dark:bg-transparent pb-28 text-gray-900 dark:text-gray-100 transition-colors">
      {/* ================= HERO ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-6 md:px-8 md:pt-10">

        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#064e3b] shadow-2xl">

          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[35px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-32 right-40 h-72 w-72 rounded-full bg-emerald-400/10 blur-2xl" />

          <div className="relative grid min-h-[360px] items-center gap-8 p-7 sm:p-10 md:grid-cols-2 md:p-14">

            <div className="max-w-xl">

              <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-4 py-2 text-xs font-bold tracking-wide text-amber-300">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                               {t("welcomeTo")}
              </span>

                             <h1 className="text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
                {language === "en" ? (
                  <>Everything You <br /> Love, <span className="text-amber-400">In One</span><br /> Place.</>
                ) : (
                  <>{t("heroTitle")}</>
                )}
              </h1>

              <p className="mt-5 max-w-md text-sm leading-7 text-emerald-100/80 sm:text-base">
                {t("heroSubtitle")}
              </p>

              <button
                onClick={() =>
                  document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })
                }
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-amber-400 px-7 py-4 font-extrabold text-emerald-950 shadow-lg shadow-black/10 transition hover:-translate-y-1 hover:bg-amber-300"
              >
                {t("exploreProducts")}
                <span className="text-lg">→</span>
              </button>
            </div>

            {/* Hero visual */}
            <div className="relative hidden h-64 items-center justify-center md:flex">

              <div className="absolute h-64 w-64 rounded-full bg-emerald-400/20 blur-2xl" />

              <div className="relative flex h-56 w-56 rotate-[-8deg] items-center justify-center rounded-[3rem] border border-white/20 bg-white/10 text-8xl shadow-2xl backdrop-blur-md transition duration-500 hover:rotate-0">
                🛍️
              </div>

              <div className="absolute bottom-4 left-0 rounded-2xl bg-white px-5 py-3 shadow-xl">
                <p className="text-xs font-semibold text-gray-400">
                  YOUR FAVORITE STORE
                </p>
                <p className="font-black text-emerald-800">
                  Dessie Market ✨
                </p>
              </div>

              <div className="absolute right-0 top-4 rounded-2xl bg-amber-400 px-4 py-3 shadow-xl">
                <p className="text-sm font-black text-emerald-950">
                  Shop Smart!
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ================= PROMOTIONS ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-8 md:px-8">

        <div className="grid gap-4 sm:grid-cols-2">

          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 to-orange-400 p-6 shadow-md transition hover:-translate-y-1">
            <div className="absolute -right-5 -top-8 text-8xl opacity-20">
              🎁
            </div>

              <p className="text-xs font-extrabold uppercase tracking-widest text-amber-950/70">
              {t("specialOffers")}
            </p>
            <h2 className="mt-2 text-2xl font-black text-amber-950">
              {t("amazingDeals")}
            </h2>
            <p className="mt-2 text-sm text-amber-950/80">
              {t("discoverGreatFinds")}
            </p>
          </div>

          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-900 p-6 shadow-md transition hover:-translate-y-1">
            <div className="absolute -right-5 -top-8 text-8xl opacity-20">
              🚚
            </div>

                        <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-200">
              {t("shopWithEase")}
            </p>
            <h2 className="mt-2 text-2xl font-black text-white">
              {t("localShopping")}
            </h2>
            <p className="mt-2 text-sm text-emerald-100">
              {t("exploreLocal")}
            </p>
          </div>

        </div>
      </section>

      {/* ================= SEARCH ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-10 md:px-8">

        <div className="relative">
          <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl">
            🔍
          </span>

           <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border border-gray-200 bg-white py-5 pl-14 pr-5 text-sm shadow-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
          />
        </div>

      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-10 md:px-8">

               <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              EXPLORE
            </p>
                       <h2 className="mt-1 text-2xl font-black tracking-tight">
              {t("shopByCategory")}
            </h2>
          </div>

          <span className="text-xs font-medium text-gray-400">
                       {categories.length - 1} {t("categoriesCount")}
          </span>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

                    {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setActiveCategory(cat.name)} // Keep cat.name for the logic
              className={`flex min-w-[105px] flex-col items-center gap-3 rounded-2xl border p-4 transition duration-300 hover:-translate-y-1 ${
                activeCategory === cat.name
                  ? "border-emerald-700 bg-emerald-700 text-white shadow-lg shadow-emerald-700/20"
                  : "border-gray-100 bg-white text-gray-700 shadow-sm hover:border-emerald-200 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-300"
              }`}
            >
              <span className="text-3xl">{cat.icon}</span>
              <span className="whitespace-nowrap text-xs font-bold">
                {t(cat.label as any)} {/* <--- USE t(cat.label) HERE */}
              </span>
            </button>
          ))}

        </div>
      </section>

      {/* ================= PRODUCTS ================= */}
      <section
        id="products"
        className="mx-auto max-w-7xl px-4 pb-12 pt-8 md:px-8"
      >

        <div className="mb-6 flex items-end justify-between">

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              HANDPICKED FOR YOU
            </p>

                       <h2 className="mt-1 text-2xl font-black tracking-tight md:text-3xl">
              {activeCategory === "All" ? t("trendingProducts") : activeCategory}
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Find something you will love.
            </p>
          </div>

          <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
            {filteredProducts.length} {t("products")}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-3xl bg-gray-200"
              />
            ))}
          </div>

        ) : filteredProducts.length === 0 ? (

          <div className="rounded-3xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm">

            <div className="text-6xl">🛍️</div>

                       <h3 className="mt-5 text-xl font-black">
              {t("noProducts")}
            </h3>
            <p className="mt-2 text-sm text-gray-400">
              {t("tryAnotherSearch")}
            </p>
            <button
              onClick={() => { setSearch(""); setActiveCategory("All"); }}
              className="mt-6 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              {t("viewAll")}
            </button>

          </div>

        ) : (

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">

                       {filteredProducts.map((product) => (
              <Link href={`/product/${product.id}`} key={product.id} className="group block">
                <article
                  className="overflow-hidden rounded-3xl border border-gray-100 bg-white dark:bg-gray-900 dark:border-gray-800 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl h-full"
                >
                  {/* Product image */}
                  <div className="relative h-40 overflow-hidden bg-gray-100 sm:h-52">
                    {product.image_urls?.[0] ? (
                      <img
                        src={product.image_urls[0]}
                        alt={product.name_en}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-5xl">
                        🛍️
                      </div>
                    )}

                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold text-emerald-800 shadow-sm backdrop-blur">
                      {product.category}
                    </span>

                    {/* IMPORTANT: We use onClick preventDefault and stopPropagation so clicking this doesn't open the product page */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        addToCart({
                          id: product.id,
                          name_en: product.name_en,
                          name_am: product.name_am,
                          price: Number(product.price),
                          image_urls: product.image_urls,
                          shop_name: product.shop_name,
                          category: product.category,
                        });
                      }}
                      aria-label="Add to cart"
                      className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl font-bold text-emerald-700 shadow-lg transition hover:scale-110 hover:bg-emerald-700 hover:text-white z-10"
                    >
                      +
                    </button>
                  </div>

                  {/* Product information */}
                  <div className="p-3 sm:p-4">
                    <p className="mb-1 truncate text-[11px] font-semibold text-gray-400">
                      {product.shop_name || "Dessie Market"}
                    </p>

                    <h3 className="line-clamp-1 text-sm font-extrabold text-gray-900 dark:text-white sm:text-base">
                      {product.name_en}
                    </h3>

                    {product.name_am && (
                      <p className="mt-1 line-clamp-1 text-xs text-gray-400">
                        {product.name_am}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 dark:border-gray-800 pt-3">
                      <div>
                        <p className="text-[10px] font-medium text-gray-400">
                          PRICE
                        </p>
                        <p className="text-base font-black text-emerald-800 sm:text-lg">
                          {Number(product.price).toLocaleString()}{" "}
                          <span className="text-[10px] font-bold">ETB</span>
                        </p>
                      </div>

                      {/* Another add button for convenience */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addToCart({
                            id: product.id,
                            name_en: product.name_en,
                            name_am: product.name_am,
                            price: Number(product.price),
                            image_urls: product.image_urls,
                            shop_name: product.shop_name,
                            category: product.category,
                          });
                        }}
                        className="rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-extrabold text-emerald-800 transition hover:bg-emerald-700 hover:text-white"
                      >
                        {t("add")} +
                      </button>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>

        )}
      </section>

      {/* ================= FOOTER PROMO ================= */}
      <section className="mx-auto max-w-7xl px-4 pb-10 md:px-8">

        <div className="flex flex-col items-center justify-between gap-5 rounded-3xl bg-[#102d25] p-8 text-center text-white sm:flex-row sm:text-left md:p-10">

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              DESSIE MARKET
            </p>

                        <h2 className="mt-2 text-2xl font-black">
              {t("journeyStarts")}
            </h2>
            <p className="mt-2 text-sm text-gray-300">
              {t("discoverMore")}
            </p>
          </div>

          <button
            onClick={() => window.scrollTo({
              top: 0,
              behavior: "smooth",
            })}
            className="shrink-0 rounded-xl bg-amber-400 px-6 py-3 font-extrabold text-emerald-950 transition hover:bg-amber-300"
          >
                       {t("backToTop")}
          </button>

        </div>
      </section>

    </main>
  );
}
