"use client";

import { useLanguage } from "../../context/LanguageContext";
import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useCart } from "../../context/CartContext";
import Link from "next/link";

function ProductContent() {
  const { t, language } = useLanguage();
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (data) setProduct(data);
      setLoading(false);
    }

    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (!product) return;

    document.title = `${language === "en" ? product.name_en : product.name_am || product.name_en} | Dessie Market`;

    const tags = [
      { property: "og:title", content: product.name_en || "Dessie Market" },
      { property: "og:description", content: language === "en" ? product.desc_en : product.desc_am || product.desc_en || "Discover this product on Dessie Market." },
      { property: "og:image", content: product.image_urls?.[0] || "" },
      { property: "og:url", content: window.location.href },
      { property: "og:type", content: "product" },
    ];

    tags.forEach(({ property, content }) => {
      let tag = document.querySelector(`meta[property="${property}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("property", property);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    });
  }, [product, language]);

  const images = product?.image_urls?.length > 0 ? product.image_urls : ["/placeholder.png"];
  const price = Number(product?.price || 0);
  const formattedPrice = price.toLocaleString();

  async function handleShare() {
    if (!product) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name_en} | Dessie Market`,
          text: `Check out ${product.name_en} for ${formattedPrice} ETB on Dessie Market!`,
          url: window.location.href,
        });
      } catch {}
    } else {
      alert("Copy this link to share: " + window.location.href);
    }
  }

  function handleAddToCart() {
    if (!product) return;
    for (let i = 0; i < quantity; i += 1) {
      addToCart({
        id: product.id,
        name_en: product.name_en,
        price: Number(product.price),
        image_urls: product.image_urls,
        shop_name: product.shop_name,
        category: product.category,
      });
    }
    setCartMessage(`${quantity} ${quantity === 1 ? "item" : "items"} added to your cart`);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7f8f3] px-5 py-10 pb-32">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="h-5 w-32 rounded-full bg-emerald-100" />
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div className="aspect-square rounded-[2rem] bg-emerald-100" />
            <div className="space-y-5 py-6">
              <div className="h-6 w-28 rounded-full bg-emerald-100" />
              <div className="h-12 w-4/5 rounded-xl bg-emerald-100" />
              <div className="h-8 w-2/5 rounded-xl bg-emerald-100" />
              <div className="h-40 rounded-3xl bg-emerald-100" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f7f8f3] px-6 text-center pb-32">
        <div className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-3xl text-emerald-800">✦</div>
        <h1 className="text-2xl font-black text-[#173b2d]">Product not found</h1>
        <p className="mt-2 text-sm text-gray-500">This product may no longer be available.</p>
        <Link href="/" className="mt-6 rounded-full bg-[#075d43] px-6 py-3 font-bold text-white transition hover:bg-[#064b37]">
          Browse products
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f3] pb-32 text-[#173b2d] md:pb-12">
      <header className="sticky top-0 z-40 border-b border-emerald-950/10 bg-[#f7f8f3]/90 px-4 backdrop-blur-xl md:px-8">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-[#075d43]">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-emerald-900/10 bg-white text-xl transition hover:-translate-x-0.5">←</span>
            <span className="hidden sm:inline">Back</span>
          </Link>
          <Link href="/" className="text-sm font-black tracking-[0.16em] text-[#075d43] sm:text-base">
            DESSIE<span className="text-[#d4a62a]">.</span>MARKET
          </Link>
          <button type="button" onClick={handleShare} className="flex h-10 items-center gap-2 rounded-full border border-emerald-900/10 bg-white px-4 text-sm font-bold transition hover:bg-emerald-50">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 10.7 6.8-4.4M8.6 13.3l6.8 4.4" /></svg>
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-5 md:px-8 md:pt-8">
        <div className="grid items-start gap-8 md:grid-cols-2 md:gap-12">
          
          {/* Product images */}
          <section className="relative">
            <div className="group relative aspect-square overflow-hidden rounded-[2rem] border border-emerald-950/5 bg-white shadow-[0_20px_60px_-35px_rgba(9,68,47,0.35)]">
              <div className="absolute inset-0 bg-gradient-to-br from-[#f4f0df] via-white to-[#e5eee5]" />
              <img key={images[activeImage]} src={images[activeImage]} alt={product.name_en} className="relative h-full w-full object-contain p-6 transition duration-500 group-hover:scale-[1.03] md:p-10" />
            </div>
            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {images.map((image: string, index: number) => (
                  <button key={index} type="button" onClick={() => setActiveImage(index)} className={`h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl border-2 bg-white p-1 transition md:h-20 md:w-20 ${activeImage === index ? "border-[#075d43] shadow-md" : "border-transparent opacity-70 hover:opacity-100"}`}>
                    <img src={image} alt="" className="h-full w-full rounded-xl object-contain" />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Product details */}
          <section className="md:pt-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e5eee5] px-4 py-2 text-xs font-extrabold text-[#075d43]">
              <span className="h-2 w-2 rounded-full bg-[#d4a62a]" />{product.category}
            </span>
            <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight text-[#173b2d] md:text-5xl">
              {language === "en" ? product.name_en : product.name_am || product.name_en}
            </h1>
            {language === "en" && product.name_am && <p className="mt-2 text-base font-medium text-gray-500 md:text-lg">{product.name_am}</p>}
            
            <div className="mt-7 flex items-end gap-2 border-b border-emerald-950/10 pb-6">
              <span className="text-4xl font-black tracking-tight text-[#075d43] md:text-5xl">{formattedPrice}</span>
              <span className="pb-1 text-sm font-bold text-gray-500">{t("etb")}</span>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-950/10 bg-white/80 p-4">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e5eee5] text-lg font-black text-[#075d43]">
                {(product.shop_name || "D").slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">{t("shopn")}</p>
                <p className="truncate text-sm font-extrabold text-[#173b2d]">{product.shop_name || "Dessie Market"}</p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-gray-400">{t("productd")}</h2>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-7 text-gray-600 md:text-[15px]">
                {language === "en" ? product.desc_en || t("productdd") : product.desc_am || product.desc_en || t("productdd")}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-2xl border border-emerald-950/10 bg-white px-4 py-3">
              <div>
                <p className="text-sm font-extrabold">{t("quantity")}</p>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-[#f3f5ef] p-1">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} className="grid h-9 w-9 place-items-center rounded-full text-[#075d43] transition hover:bg-white disabled:opacity-40">−</button>
                <span className="w-8 text-center text-sm font-black">{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => q + 1)} className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#075d43] shadow-sm transition hover:bg-emerald-50">+</button>
              </div>
            </div>

            <button type="button" onClick={handleAddToCart} className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl bg-[#075d43] px-6 py-[18px] text-base font-extrabold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:bg-[#064b37]">
              <span aria-hidden="true">🛒</span>
              {t("addToCart")}
              <span className="text-emerald-200">·</span>
              {(price * quantity).toLocaleString()} ETB
            </button>

            {cartMessage && (
              <div className="mt-4 flex flex-col gap-3">
                <p role="status" className="text-sm font-bold text-[#075d43]">✓ {cartMessage}</p>
                <Link href="/cart" className="flex items-center justify-center rounded-xl bg-amber-400 px-6 py-3 text-sm font-black text-emerald-950 shadow-md transition hover:bg-amber-300">
                  Go to Cart →
                </Link>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#f7f8f3] font-bold text-[#075d43]">Loading product…</main>}>
      <ProductContent />
    </Suspense>
  );
}