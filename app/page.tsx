"use client";

import Link from "next/link";
import { Playfair_Display } from "next/font/google";
import { useLanguage } from "./context/LanguageContext";
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import { useCart } from "./context/CartContext";

const display = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  display: "swap",
});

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

const heroBackground = {
  background:
    "radial-gradient(900px 420px at 88% -10%, rgba(251,191,36,.25), transparent 60%), radial-gradient(700px 520px at -10% 115%, rgba(52,211,153,.25), transparent 55%), linear-gradient(135deg, #022c22 0%, #064e3b 55%, #0b6b50 100%)",
};

const dotPattern = {
  backgroundImage: "radial-gradient(rgba(255,255,255,.08) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
};

const heroPositions = [
  "left-2 top-2 h-60 w-44 -rotate-6",
  "right-2 top-10 h-64 w-48 rotate-6",
  "left-1/3 bottom-0 z-10 h-40 w-56 -rotate-1",
];

export default function Home() {
    const [promotions, setPromotions] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [addedId, setAddedId] = useState<any>(null);
  const { addToCart } = useCart();
  const { t, language } = useLanguage();

  const headingFont = language === "en" ? display.className : "";

  useEffect(() => {
        async function fetchProducts() {
      // Fetch Products
      const { data: productData, error: productError } = await supabase
        .from("products")
        .select("*")
        .eq("available", true); // ONLY SHOW AVAILABLE PRODUCTS

      if (productData) setProducts(productData);
      if (productError) console.error("Error fetching products:", productError);

      // Fetch Promotions
      const { data: promoData, error: promoError } = await supabase
        .from("promotions")
        .select("*")
        .eq("is_active", true)
        .limit(2);

      if (promoData) setPromotions(promoData);
      if (promoError) console.error("Error fetching promotions:", promoError);

      setLoading(false);
    }
    fetchProducts();
  }, []);
       // Scroll restoration logic
  useEffect(() => {
    if (loading) return; // Wait for products to load

    // 1. Restore scroll position
    const savedScroll = localStorage.getItem("homeScrollPosition"); // Use localStorage
    if (savedScroll) {
      setTimeout(() => {
        window.scrollTo({ top: parseInt(savedScroll, 10), behavior: "instant" });
        // We DO NOT remove it here. We will overwrite it when they click a product.
      }, 200);
    }
  }, [loading]);// We depend on 'loading' so it restores AFTER products are fetched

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
      selectedCategory === "all" || productCategory === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const heroProducts = products.filter((p) => p.image_urls?.[0]).slice(0, 3);
  const activeCat = categories.find((c) => c.name === activeCategory);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

   const handleAdd = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Calculate discounted price for the cart
    const discount = Number(product.discount_percent) || 0;
    const originalPrice = Number(product.price);
    const finalPrice = discount > 0 
      ? Math.round(originalPrice - (originalPrice * discount / 100)) 
      : originalPrice;

    addToCart({
      id: product.id,
      name_en: product.name_en,
      name_am: product.name_am,
      price: finalPrice, // <--- Use the discounted price!
      image_urls: product.image_urls,
      shop_name: product.shop_name,
      category: product.category,
    });
    
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <main className="min-h-screen bg-[#faf8f4] pb-28 text-gray-900 transition-colors dark:bg-transparent dark:text-gray-100">
      
      {/* ================= HERO SECTION ================= */}
      <section
  className="relative isolate overflow-hidden rounded-b-[1.8rem] pb-12 pt-7 text-white md:rounded-b-[3rem] md:pb-20 md:pt-14"
  style={heroBackground}
>
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-70" style={dotPattern} />
        <div className="pointer-events-none absolute -right-24 -top-32 -z-10 h-[30rem] w-[30rem] rounded-full border-[50px] border-white/[0.03]" />

        <div className="mx-auto grid max-w-7xl items-center gap-7 md:gap-10 px-4 md:grid-cols-[1.1fr_0.9fr] md:px-8">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-[11px] font-bold tracking-widest text-amber-300 backdrop-blur shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
              </span>
              {t("welcomeTo")}
            </span>

            <h1 className={`${headingFont} mt-4 text-[2rem] sm:mt-6 sm:text-5xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl`}>
              {language === "en" ? (
                <>
                  Shop the Best in Dessie,{" "}
                  <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 bg-clip-text italic text-transparent">Delivered Fast.</span>
                </>
              ) : (
                <>{t("heroTitle")}</>
              )}
            </h1>

            <p className="mt-3 sm:mt-5 max-w-md text-base leading-relaxed text-emerald-50/90 sm:text-lg">{t("heroSubtitle")}</p>

            <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={() => scrollTo("products")}
                className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-amber-300 to-amber-500 px-8 py-4 text-sm font-extrabold text-emerald-950 shadow-xl shadow-amber-500/20 transition hover:-translate-y-1 hover:shadow-2xl active:scale-95"
              >
                {t("exploreProducts")}
                <span className="transition group-hover:translate-x-1">→</span>
              </button>
              <Link
                href="/how-it-works"
                className="rounded-full border border-white/25 bg-white/5 px-7 py-4 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15 active:scale-95"
              >
                {t("heroHow")}
              </Link>
            </div>

            <dl className="mt-6 sm:mt-8 grid max-w-sm grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <dd className={`${headingFont} text-2xl font-black text-amber-300 sm:text-3xl`}>{products.length || "–"}</dd>
                <p className="mt-1 text-[11px] font-medium text-emerald-100/70 uppercase tracking-wider">{t("products")}</p>
              </div>
              <div>
                <dd className={`${headingFont} text-2xl font-black text-amber-300 sm:text-3xl`}>{categories.length - 1}</dd>
                <p className="mt-1 text-[11px] font-medium text-emerald-100/70 uppercase tracking-wider">{t("categoriesCount")}</p>
              </div>
              <div>
                <dd className={`${headingFont} text-2xl font-black text-amber-300 sm:text-3xl`}>10%</dd>
                <p className="mt-1 text-[11px] font-medium leading-tight text-emerald-100/70 uppercase tracking-wider">{t("statDeposit")}</p>
              </div>
            </dl>
          </div>

          {/* Hero Visual */}
          <div className="relative hidden h-[330px] md:block">
            <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-300/20 blur-3xl" />
            {heroProducts.length > 0 ? (
              <>
                {heroProducts.map((p, i) => (
                  <Link key={p.id} href={`/product/${p.id}`} className={`absolute overflow-hidden rounded-[2rem] border-4 border-white/90 bg-white shadow-2xl transition duration-500 hover:z-30 hover:rotate-0 hover:scale-105 ${heroPositions[i]}`}>
                    <img src={p.image_urls[0]} alt={p.name_en} className="h-full w-full object-cover" />
                  </Link>
                ))}
              </>
            ) : (
              <div className="absolute left-1/2 top-1/2 flex h-60 w-60 -translate-x-1/2 -translate-y-1/2 rotate-[-8deg] items-center justify-center rounded-[3rem] border border-white/20 bg-white/10 text-8xl shadow-2xl backdrop-blur-md transition duration-500 hover:rotate-0">🛍️</div>
            )}
            <div className="absolute -left-4 bottom-12 z-20 rounded-2xl bg-white px-5 py-3 shadow-2xl dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
              <p className="text-[10px] font-bold tracking-widest text-amber-600 uppercase">{t("dessiem")}</p>
              <p className="mt-1 text-sm font-black text-emerald-900 dark:text-emerald-300">10% · 50% · 100%</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SEARCH BAR ================= */}
      <section className="relative z-20 mx-auto -mt-10 max-w-3xl px-4">
        <div className="relative flex items-center rounded-full bg-white shadow-[0_24px_60px_-18px_rgba(6,78,59,0.5)] ring-1 ring-emerald-900/10 transition focus-within:ring-2 focus-within:ring-amber-400 dark:bg-gray-900 dark:ring-gray-700">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="ml-5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden>
            <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") scrollTo("products"); }}
            className="min-w-0 flex-1 bg-transparent py-4 pl-3 pr-2 text-base outline-none placeholder:text-gray-400 sm:py-[1.15rem]"
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} aria-label={t("clearSearch")} className="mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 dark:bg-gray-800">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-3.5 w-3.5"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          )}
          <button type="button" onClick={() => scrollTo("products")} aria-label={t("exploreProducts")} className="m-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-[#064e3b] text-white shadow-md transition hover:scale-105 active:scale-95 sm:h-11 sm:w-11">
            →
          </button>
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-12 md:px-8">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-amber-600 uppercase">{t("exploreEyebrow")}</p>
            <h2 className={`${headingFont} mt-1 text-2xl font-black tracking-tight md:text-3xl`}>{t("shopByCategory")}</h2>
          </div>
          <span className="text-xs font-medium text-gray-400">{categories.length - 1} {t("categoriesCount")}</span>
        </div>
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => {
            const active = activeCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(cat.name)}
                aria-pressed={active}
                className={`flex shrink-0 snap-start items-center gap-3 rounded-full border py-2 pl-2 pr-5 transition duration-300 active:scale-95 ${
                  active
                    ? "border-emerald-800 bg-gradient-to-r from-emerald-700 to-[#064e3b] text-white shadow-lg shadow-emerald-900/25"
                    : "border-gray-200 bg-white text-gray-700 hover:border-amber-300 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
                }`}
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${active ? "bg-white/15" : "bg-emerald-50 dark:bg-gray-800"}`}>{cat.icon}</span>
                <span className="whitespace-nowrap text-sm font-bold">{t(cat.label as any)}</span>
              </button>
            );
          })}
        </div>
      </section>

     
           {/* ================= DYNAMIC PROMOTION BANNERS ================= */}
      {promotions.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-8 md:px-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {promotions.map((promo, index) => (
              <div
                key={promo.id}
                className={`group relative isolate flex min-h-[160px] flex-col justify-between overflow-hidden rounded-[1.5rem] p-6 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:min-h-[180px] ${!promo.background_image ? promo.background_color : ''}`}
              >
                {/* Background Image (If exists) */}
                {promo.background_image && (
                  <>
                    <img 
                      src={promo.background_image} 
                      alt={promo.title_en} 
                      className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    {/* Dark overlay to make text readable */}
                    <div className="absolute inset-0 -z-10 bg-black/50" />
                  </>
                )}

                {/* Decorative icon based on index (Only if no image) */}
                {!promo.background_image && (
                  <div className="pointer-events-none absolute -right-6 -top-8 text-[7rem] opacity-20 transition duration-500 group-hover:rotate-12">
                    {index === 0 ? "🔥" : "✨"}
                  </div>
                )}

                <div className="relative z-10">
                  <span className={`inline-block rounded-full bg-white/20 px-3 py-1 text-[10px] font-black uppercase tracking-wider backdrop-blur ${promo.text_color}`}>
                    {index === 0 ? "Limited Time" : "Just Landed"}
                  </span>
                  
                  <h2 className={`${headingFont} mt-3 text-2xl font-black sm:text-3xl drop-shadow-md ${promo.background_image ? 'text-white' : promo.text_color}`}>
                    {language === "en" ? promo.title_en : promo.title_am || promo.title_en}
                  </h2>
                  
                  <p className={`mt-2 max-w-xs text-sm font-medium drop-shadow-md ${promo.background_image ? 'text-white/90' : (index === 0 ? "text-red-50" : "text-emerald-100")}`}>
                    {language === "en" ? promo.subtitle_en : promo.subtitle_am || promo.subtitle_en}
                  </p>
                </div>

                <div className="relative z-10 mt-4">
                  <button
                    onClick={() => scrollTo("products")}
                    className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-gray-900 shadow-md transition hover:bg-gray-50 hover:scale-105"
                  >
                    {language === "en" ? promo.button_text_en : promo.button_text_am || promo.button_text_en}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= PRODUCTS ================= */}
      <section id="products" className="mx-auto max-w-7xl scroll-mt-4 px-4 pb-16 pt-12 md:px-8">
        <div className="mb-7 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.2em] text-amber-600 uppercase">{t("pickedEyebrow")}</p>
            <h2 className={`${headingFont} mt-1 text-2xl font-black tracking-tight md:text-4xl`}>
              {activeCategory === "All" ? t("trendingProducts") : t((activeCat?.label ?? "all") as any)}
            </h2>
            <p className="mt-1.5 text-sm text-gray-400">{t("findSomething")}</p>
          </div>
          <span className="shrink-0 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-300">
            {filteredProducts.length} {t("products")}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="overflow-hidden rounded-[1.4rem] bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-900 dark:ring-gray-800">
                <div className="aspect-[4/5] animate-pulse bg-gray-200 dark:bg-gray-800" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-[1.75rem] border border-gray-100 bg-white px-5 py-16 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="text-6xl">🛍️</div>
            <h3 className={`${headingFont} mt-5 text-xl font-black`}>{t("noProducts")}</h3>
            <p className="mt-2 text-sm text-gray-400">{t("tryAnotherSearch")}</p>
            <button onClick={() => { setSearch(""); setActiveCategory("All"); }} className="mt-6 rounded-full bg-gradient-to-r from-emerald-700 to-[#064e3b] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 active:scale-95">
              {t("viewAll")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
                       {filteredProducts.map((product) => {
              const added = addedId === product.id;
              
              // Real Discount Logic from Supabase
              const discount = Number(product.discount_percent) || 0;
              const originalPrice = Number(product.price);
              const finalPrice = discount > 0 
                ? Math.round(originalPrice - (originalPrice * discount / 100)) 
                : originalPrice;

              return (
               <Link 
  href={`/product/${product.id}`} 
  key={product.id} 
  className="group block"
  onClick={() => {
    localStorage.setItem("homeScrollPosition", window.scrollY.toString());
  }}
>
                  <article className="flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-sm ring-1 ring-gray-100 transition duration-300 hover:-translate-y-2 hover:shadow-[0_26px_50px_-22px_rgba(6,78,59,0.4)] dark:bg-gray-900 dark:ring-gray-800">
                    <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-emerald-50 to-amber-50 dark:from-gray-800 dark:to-gray-800">
                      {product.image_urls?.[0] ? (
                        <img src={product.image_urls[0]} alt={product.name_en} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-5xl">🛍️</div>
                      )}
                      
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/20 to-transparent" />
                      
                      {/* Category Badge */}
                      <span className="absolute left-3 top-3 max-w-[80%] truncate rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold text-emerald-800 shadow-sm backdrop-blur">
                        {product.category}
                      </span>

                      {/* REAL DISCOUNT BADGE */}
                      {discount > 0 && (
                        <span className="absolute right-3 top-3 rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-extrabold text-white shadow-md">
                          -{discount}%
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-3 sm:p-4">
                      <p className="truncate text-[10px] font-bold tracking-wider text-amber-600 uppercase">{product.shop_name || "Dessie Market"}</p>
                      <h3 className="mt-1.5 line-clamp-1 text-sm font-extrabold text-gray-900 dark:text-white sm:text-base">{product.name_en}</h3>
                      {product.name_am && <p className="mt-0.5 line-clamp-1 text-xs text-gray-400">{product.name_am}</p>}

                      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">{t("priceLabel")}</p>
                          
                          {/* PRICE DISPLAY WITH DISCOUNT */}
                          {discount > 0 ? (
                            <div className="flex flex-col">
                              <p className="text-xs font-bold text-gray-400 line-through">
                                {originalPrice.toLocaleString()} ETB
                              </p>
                              <p className="truncate text-base font-black text-red-600 dark:text-red-500 sm:text-lg">
                                {finalPrice.toLocaleString()} <span className="text-[10px] font-bold text-amber-600">ETB</span>
                              </p>
                            </div>
                          ) : (
                            <p className="truncate text-base font-black text-emerald-800 dark:text-emerald-400 sm:text-lg">
                              {originalPrice.toLocaleString()} <span className="text-[10px] font-bold text-amber-600">ETB</span>
                            </p>
                          )}
                        </div>

                        <button
                          onClick={(e) => handleAdd(e, product)}
                          aria-label={t("addToCart")}
                          className={`flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-0 text-white shadow-md transition active:scale-90 sm:px-4 ${
                            added ? "bg-amber-500" : "bg-gradient-to-br from-emerald-600 to-[#064e3b] hover:shadow-lg hover:scale-105"
                          }`}
                        >
                          {added ? (
                            <><span className="text-base leading-none">✓</span><span className="hidden text-xs font-extrabold sm:inline">{t("addedLabel")}</span></>
                          ) : (
                            <><span className="text-xl font-bold leading-none">+</span><span className="hidden text-xs font-extrabold sm:inline">{t("add")}</span></>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ================= HOW IT WORKS (Summary) ================= */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-4 px-4 pb-12 md:px-8">
        <div className="rounded-[2.5rem] border border-amber-100 bg-gradient-to-br from-white to-amber-50/60 p-7 shadow-sm dark:border-gray-800 dark:from-gray-900 dark:to-gray-900 md:p-12">
          <p className="text-[11px] font-bold tracking-[0.2em] text-amber-600 uppercase">{t("dessiem")}</p>
          <h2 className={`${headingFont} mt-1 text-2xl font-black tracking-tight md:text-4xl`}>{t("howItWorks")}</h2>
          
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              { n: "1", icon: "🛍️", title: t("how1Title"), desc: t("how1Desc") },
              { n: "2", icon: "💳", title: t("how2Title"), desc: t("how2Desc") },
              { n: "3", icon: "📦", title: t("how3Title"), desc: t("how3Desc") },
            ].map((step) => (
              <div key={step.n} className="relative rounded-[1.5rem] bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-2xl dark:bg-gray-700">{step.icon}</span>
                  <span className={`${headingFont} text-4xl font-black text-amber-200/80`}>{step.n}</span>
                </div>
                <h3 className="mt-5 text-base font-extrabold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{step.desc}</p>
              </div>
            ))}
          </div>
          
          <div className="mt-8 text-center">
             <Link href="/how-it-works" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 transition">
                Read our full guide <span>→</span>
             </Link>
          </div>
        </div>
      </section>

      {/* ================= FOOTER PROMO ================= */}
      <section className="mx-auto max-w-7xl px-4 pb-12 md:px-8">
        <div className="relative isolate flex flex-col items-center justify-between gap-6 overflow-hidden rounded-[2.5rem] p-9 text-center text-white sm:flex-row sm:text-left md:p-14" style={heroBackground}>
          <div className="pointer-events-none absolute inset-0 -z-10 opacity-60" style={dotPattern} />
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-amber-300 uppercase">{t("dessiem")}</p>
            <h2 className={`${headingFont} mt-2 text-2xl font-black md:text-4xl`}>{t("journeyStarts")}</h2>
            <p className="mt-2 text-sm text-emerald-100/90">{t("discoverMore")}</p>
          </div>
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="shrink-0 rounded-full bg-gradient-to-r from-amber-300 to-amber-500 px-8 py-3.5 text-sm font-extrabold text-emerald-950 shadow-xl shadow-black/10 transition hover:-translate-y-1 active:scale-95">
            {t("backToTop")}
          </button>
        </div>
      </section>
    </main>
  );
}