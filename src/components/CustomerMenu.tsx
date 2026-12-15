"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Coffee,
  Clock,
  MapPin,
  Phone,
  Search,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import type { MenuData, MenuItem } from "@/types/menu";

type DietFilter = "all" | "veg" | "nonveg";

function DietBadge({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      title={isVeg ? "Vegetarian" : "Non-Vegetarian"}
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
        isVeg ? "border-emerald-600" : "border-rose-600"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          isVeg ? "bg-emerald-600" : "bg-rose-600"
        }`}
      />
    </span>
  );
}

export default function CustomerMenu() {
  const [data, setData] = useState<MenuData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [dietFilter, setDietFilter] = useState<DietFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadMenu() {
      try {
        const res = await fetch("/api/menu", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load menu");
        const json = (await res.json()) as MenuData;
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load the menu right now. Please try again.");
          setLoading(false);
        }
      }
    }
    loadMenu();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeOffers = useMemo(() => {
    return (data?.offers ?? []).filter((o) => o.active && o.image);
  }, [data]);

  const safeSlideIndex =
    activeOffers.length > 0 ? slideIndex % activeOffers.length : 0;

  useEffect(() => {
    if (activeOffers.length <= 1 || sliderPaused) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % activeOffers.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeOffers.length, sliderPaused]);

  const sortedCategories = useMemo(() => {
    if (!data) return [];
    return [...data.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  }, [data]);

  const filteredItems = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.items.filter((item) => {
      if (selectedCategory !== "all" && item.categoryId !== selectedCategory) {
        return false;
      }
      if (dietFilter === "veg" && !item.isVeg) return false;
      if (dietFilter === "nonveg" && item.isVeg) return false;
      if (q) {
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesDesc = item.description.toLowerCase().includes(q);
        const matchesTag = item.tag?.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesTag) return false;
      }
      return true;
    });
  }, [data, selectedCategory, dietFilter, searchQuery]);

  const groupedSections = useMemo(() => {
    const categoriesToShow =
      selectedCategory === "all"
        ? sortedCategories
        : sortedCategories.filter((c) => c.id === selectedCategory);

    return categoriesToShow
      .map((category) => ({
        category,
        items: filteredItems.filter((item) => item.categoryId === category.id),
      }))
      .filter((section) => section.items.length > 0);
  }, [sortedCategories, filteredItems, selectedCategory]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <div className="mb-6 h-36 animate-pulse rounded-3xl bg-amber-900/10" />
        <div className="mb-4 flex gap-2">
          <div className="h-9 w-24 animate-pulse rounded-full bg-amber-900/10" />
          <div className="h-9 w-28 animate-pulse rounded-full bg-amber-900/10" />
          <div className="h-9 w-24 animate-pulse rounded-full bg-amber-900/10" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl bg-amber-900/10"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <Coffee className="mb-3 h-10 w-10 text-amber-800" />
        <p className="text-lg font-medium text-stone-800">
          {error ?? "Menu unavailable"}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-full bg-amber-900 px-5 py-2 text-sm font-medium text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const { settings } = data;

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16">
      {/* Cafe Hero Header */}
      <header className="bg-gradient-to-br from-[#2C1E16] via-[#3D281D] to-[#563826] text-amber-50">
        <div className="mx-auto max-w-3xl px-4 pb-6 pt-7 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-200/15 px-3 py-1 text-xs font-medium text-amber-200">
                <Coffee className="h-3.5 w-3.5" />
                Digital Visual Menu
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {settings.name}
              </h1>
              {settings.tagline && (
                <p className="mt-1 text-sm text-amber-100/80">
                  {settings.tagline}
                </p>
              )}
            </div>
            <Link
              href="/cafe"
              className="shrink-0 rounded-full border border-amber-200/30 bg-white/10 px-3 py-1.5 text-xs font-semibold text-amber-100 backdrop-blur-xs transition hover:bg-white/20"
            >
              About Café
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-amber-100/75">
            {settings.openHours && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-amber-300" />
                {settings.openHours}
              </span>
            )}
            {settings.address && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-amber-300" />
                {settings.address}
              </span>
            )}
            {settings.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-amber-300" />
                {settings.phone}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Running Offers & Today's Specials Slider */}
      {activeOffers.length > 0 && (
        <section
          aria-label="Running Offers and Specials"
          className="mx-auto max-w-3xl px-4 pt-4 sm:px-6"
          onMouseEnter={() => setSliderPaused(true)}
          onMouseLeave={() => setSliderPaused(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || activeOffers.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 40) {
              setSlideIndex((prev) => (prev + 1) % activeOffers.length);
            } else if (diff < -40) {
              setSlideIndex(
                (prev) => (prev - 1 + activeOffers.length) % activeOffers.length
              );
            }
            setTouchStartX(null);
          }}
        >
          <div className="relative overflow-hidden rounded-3xl border border-amber-900/10 bg-[#2C1E16] shadow-md">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${safeSlideIndex * 100}%)` }}
            >
              {activeOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="relative h-44 w-full shrink-0 sm:h-56"
                >
                  <img
                    src={offer.image}
                    alt={offer.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-6">
                    <div className="min-w-0 flex-1">
                      {offer.badge && (
                        <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-stone-950 sm:text-xs">
                          <Sparkles className="h-3 w-3" />
                          {offer.badge}
                        </span>
                      )}
                      <h2 className="truncate text-base font-extrabold text-white sm:text-xl">
                        {offer.title}
                      </h2>
                      {offer.subtitle && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-amber-100/85 sm:text-sm">
                          {offer.subtitle}
                        </p>
                      )}
                    </div>

                    {offer.priceText && (
                      <div className="shrink-0 rounded-2xl bg-white/95 px-3 py-1.5 text-center shadow-sm backdrop-blur-xs">
                        <span className="block text-sm font-black text-amber-900 sm:text-base">
                          {offer.priceText}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {activeOffers.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous offer"
                  onClick={() =>
                    setSlideIndex(
                      (prev) =>
                        (prev - 1 + activeOffers.length) % activeOffers.length
                    )
                  }
                  className="absolute left-2.5 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition hover:bg-black/70 sm:flex"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next offer"
                  onClick={() =>
                    setSlideIndex((prev) => (prev + 1) % activeOffers.length)
                  }
                  className="absolute right-2.5 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition hover:bg-black/70 sm:flex"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                <div className="absolute right-3.5 top-3 flex items-center gap-1.5 rounded-full bg-black/40 px-2 py-1 backdrop-blur-xs">
                  {activeOffers.map((offer, idx) => (
                    <button
                      key={offer.id}
                      type="button"
                      aria-label={`Go to offer ${idx + 1}`}
                      onClick={() => setSlideIndex(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === safeSlideIndex
                          ? "w-4 bg-amber-400"
                          : "w-1.5 bg-white/60 hover:bg-white"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* Sticky Search & Category Filter Bar */}
      <div className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="mx-auto max-w-3xl px-4 py-3 sm:px-6">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search coffee, pastries, dishes..."
                className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-8 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-700 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "veg", label: "Veg" },
                  { id: "nonveg", label: "Non-Veg" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setDietFilter(opt.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    dietFilter === opt.id
                      ? "border-amber-900 bg-amber-900 text-white"
                      : "border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {opt.id === "veg" && (
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  )}
                  {opt.id === "nonveg" && (
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                  )}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Pills */}
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-0.5">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === "all"
                  ? "bg-[#2C1E16] text-amber-50 shadow-sm"
                  : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"
              }`}
            >
              All Items
            </button>
            {sortedCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat.id
                    ? "bg-[#2C1E16] text-amber-50 shadow-sm"
                    : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Sections */}
      <main className="mx-auto max-w-3xl px-4 pt-6 sm:px-6">
        {groupedSections.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white/70 px-6 py-14 text-center">
            <UtensilsCrossed className="mx-auto mb-3 h-9 w-9 text-stone-400" />
            <p className="text-base font-semibold text-stone-700">
              No dishes match your filter
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Try clearing your search or selecting another category.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setDietFilter("all");
                setSearchQuery("");
              }}
              className="mt-4 rounded-full bg-amber-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-9">
            {groupedSections.map(({ category, items }) => (
              <section key={category.id}>
                <div className="mb-3.5 flex items-baseline justify-between">
                  <h2 className="text-lg font-bold text-[#2C1E16] sm:text-xl">
                    {category.name}
                  </h2>
                  <span className="text-xs font-medium text-stone-500">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {items.map((item) => (
                    <article
                      key={item.id}
                      onClick={() => setActiveItem(item)}
                      className={`group cursor-pointer overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                        !item.available ? "opacity-65" : ""
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-stone-300">
                            <Coffee className="h-8 w-8 sm:h-10 sm:w-10" />
                          </div>
                        )}

                        {item.tag && (
                          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-amber-950/85 px-2 py-0.5 text-[10px] font-semibold text-amber-100 backdrop-blur-sm sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px]">
                            <Sparkles className="h-2.5 w-2.5 text-amber-300 sm:h-3 sm:w-3" />
                            <span className="max-w-[90px] truncate sm:max-w-none">
                              {item.tag}
                            </span>
                          </span>
                        )}

                        {!item.available && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/45 p-2 text-center">
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-900 sm:px-3 sm:py-1 sm:text-xs">
                              Unavailable
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-2.5 sm:p-4">
                        <div className="flex items-start gap-1.5 sm:gap-2">
                          <div className="mt-0.5">
                            <DietBadge isVeg={item.isVeg} />
                          </div>
                          <h3 className="line-clamp-2 text-xs font-bold leading-snug text-stone-900 sm:text-base">
                            {item.name}
                          </h3>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-amber-900 sm:text-base">
                            {settings.currency}
                            {item.price}
                          </span>
                          <span className="text-[10px] font-medium text-amber-800/75 sm:text-xs">
                            View →
                          </span>
                        </div>
                        {item.description && (
                          <p className="mt-1.5 hidden line-clamp-2 text-xs leading-relaxed text-stone-600 sm:block">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mx-auto mt-12 max-w-3xl px-4 text-center text-xs text-stone-500">
        <p>
          {settings.name} • Tap any dish to view full details
        </p>
        <div className="mt-2 flex items-center justify-center gap-4">
          <Link
            href="/cafe"
            className="text-stone-500 underline underline-offset-4 hover:text-stone-800"
          >
            Café Website
          </Link>
          <Link
            href="/admin"
            className="text-stone-400 underline underline-offset-4 hover:text-stone-700"
          >
            Café Admin Panel
          </Link>
        </div>
      </footer>

      {/* Item Detail Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full bg-stone-100">
              {activeItem.image ? (
                <img
                  src={activeItem.image}
                  alt={activeItem.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-stone-300">
                  <Coffee className="h-14 w-14" />
                </div>
              )}
              <button
                onClick={() => setActiveItem(null)}
                aria-label="Close"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm hover:bg-black/80"
              >
                <X className="h-5 w-5" />
              </button>
              {activeItem.tag && (
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-amber-950/85 px-3 py-1 text-xs font-semibold text-amber-100">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  {activeItem.tag}
                </span>
              )}
            </div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <DietBadge isVeg={activeItem.isVeg} />
                  <h3 className="text-xl font-bold text-stone-900">
                    {activeItem.name}
                  </h3>
                </div>
                <span className="shrink-0 text-xl font-extrabold text-amber-900">
                  {settings.currency}
                  {activeItem.price}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                {activeItem.description || "Freshly prepared to order."}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                    activeItem.available
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {activeItem.available ? "Available Now" : "Currently Unavailable"}
                </span>
                <button
                  onClick={() => setActiveItem(null)}
                  className="rounded-full bg-[#2C1E16] px-5 py-2 text-xs font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
