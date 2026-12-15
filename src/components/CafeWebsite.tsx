"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  Copy,
  Disc3,
  Flame,
  Leaf,
  MapPin,
  Menu,
  Phone,
  Sparkles,
  Star,
  Sun,
  Users,
  Wifi,
  X,
} from "lucide-react";
import type { MenuData } from "@/types/menu";

interface BrewMethod {
  id: string;
  name: string;
  origin: string;
  temp: string;
  time: string;
  notes: string;
  description: string;
  image: string;
}

const BREW_METHODS: BrewMethod[] = [
  {
    id: "v60",
    name: "Hand-Poured V60",
    origin: "Chikmagalur Estate, Lot #14",
    temp: "93°C",
    time: "2m 45s",
    notes: "Jasmine • Caramel • Blood Orange",
    description:
      "Precision spiral pour-over highlighting delicate floral aromatics and a silky, tea-like finish.",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "espresso",
    name: "9-Bar Espresso Pull",
    origin: "Coorg & Ethiopian Blend",
    temp: "91°C",
    time: "28 sec",
    notes: "Dark Chocolate • Roasted Hazelnut • Honey",
    description:
      "Dialed in every morning for syrupy body, tiger-striped crema, and zero bitterness.",
    image:
      "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "coldbrew",
    name: "18-Hour Cold Steep",
    origin: "Bababudangiri High-Grown",
    temp: "4°C",
    time: "18 Hours",
    notes: "Cacao Nib • Molasses • Crisp Citrus",
    description:
      "Slow-extracted in small glass towers for ultra-smooth, naturally sweet refreshment over hand-cut ice.",
    image:
      "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "matcha",
    name: "Ceremonial Whisk",
    origin: "Uji, Kyoto Prefecture",
    temp: "78°C",
    time: "45 sec",
    notes: "Umami • Sweet Cream • Fresh Bamboo",
    description:
      "First-harvest shade-grown matcha hand-whisked with bamboo chasen and poured over velvety oat or dairy milk.",
    image:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1000&q=80",
  },
];

const SPACES = [
  {
    id: "roastery",
    title: "The Roastery Bar",
    subtitle: "Front-row seats to every pour",
    description:
      "Watch our head baristas weigh, grind, and extract single-origin flights at our custom terrazzo espresso bar.",
    perks: ["Espresso Tasting Flights", "Barista Conversations", "Open Bakery Counter"],
    image:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "courtyard",
    title: "Sunlit Courtyard",
    subtitle: "Lush greenery & golden hour light",
    description:
      "An open-air garden patio framed by olive trees and terracotta planters — ideal for slow weekend brunches.",
    perks: ["Pet-Friendly Patio", "Morning Sunlight", "Brunch Seating"],
    image:
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "lounge",
    title: "Vinyl & Work Lounge",
    subtitle: "Acoustic warmth & 1Gbps Wi-Fi",
    description:
      "Deep walnut booths, warm analog vinyl records spinning all afternoon, and discreet power outlets at every table.",
    perks: ["1Gbps Fiber Wi-Fi", "Power at Every Seat", "Curated Vinyl Sound"],
    image:
      "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1200&q=80",
  },
];

const REVIEWS = [
  {
    quote:
      "Easily the best flat white and almond croissant in town. The courtyard feels like a quiet escape from the city rush.",
    author: "Ananya R.",
    role: "Coffee Enthusiast",
  },
  {
    quote:
      "From the vinyl records to the 18-hour cold brew tonic, every detail here is thoughtful. My favorite spot to work and unwind.",
    author: "Karthik M.",
    role: "Product Designer",
  },
  {
    quote:
      "Loved being able to scan the table QR, see actual photos of every dish, and discover their seasonal cheesecake.",
    author: "Meera S.",
    role: "Weekend Regular",
  },
];

export default function CafeWebsite() {
  const [data, setData] = useState<MenuData | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeBrewId, setActiveBrewId] = useState<string>("v60");
  const [activeSpaceId, setActiveSpaceId] = useState<string>("roastery");
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Reservation Form
  const [resName, setResName] = useState("");
  const [resGuests, setResGuests] = useState("2 Guests");
  const [resDate, setResDate] = useState("");
  const [resTime, setResTime] = useState("10:30 AM");
  const [resZone, setResZone] = useState("Sunlit Courtyard");
  const [resConfirmed, setResConfirmed] = useState(false);

  useEffect(() => {
    fetch("/api/menu", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: MenuData | null) => {
        if (json) setData(json);
      })
      .catch(() => {});
  }, []);

  const settings = data?.settings ?? {
    name: "Brew & Bloom Café",
    tagline: "Artisan Coffee, Fresh Bakes & Cozy Vibes",
    currency: "₹",
    address: "14th Main, Indiranagar, Bengaluru",
    phone: "+91 98765 43210",
    openHours: "8:00 AM – 10:30 PM",
  };

  const activeBrew =
    BREW_METHODS.find((b) => b.id === activeBrewId) ?? BREW_METHODS[0];
  const activeSpace =
    SPACES.find((s) => s.id === activeSpaceId) ?? SPACES[0];

  const featuredItems = (data?.items ?? [])
    .filter((i) => i.available && i.image)
    .slice(0, 6);
  const activeOffers = (data?.offers ?? []).filter((o) => o.active).slice(0, 3);

  function handleReservationSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!resName.trim()) return;
    setResConfirmed(true);
  }

  function handleCopyPhone() {
    if (!settings.phone || typeof navigator === "undefined") return;
    navigator.clipboard.writeText(settings.phone).then(() => {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    });
  }

  return (
    <div className="min-h-screen bg-[#0F0D0C] text-[#F4EFEA] selection:bg-[#D4A373] selection:text-[#0F0D0C]">
      {/* Floating Glass Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/10 bg-[#171311]/80 px-4 py-2.5 backdrop-blur-xl sm:px-6">
          <Link href="/cafe" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4A373] text-[#0F0D0C]">
              <Coffee className="h-4 w-4" />
            </span>
            <span
              className="text-base font-bold tracking-tight text-[#F4EFEA]"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              {settings.name}
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-medium tracking-wide text-stone-300 md:flex">
            <a href="#craft" className="transition hover:text-[#D4A373]">
              THE CRAFT
            </a>
            <a href="#tasting" className="transition hover:text-[#D4A373]">
              SIGNATURE MENU
            </a>
            <a href="#spaces" className="transition hover:text-[#D4A373]">
              SPACES
            </a>
            <a href="#reserve" className="transition hover:text-[#D4A373]">
              RESERVE
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D4A373] px-4 py-2 text-xs font-bold text-[#0F0D0C] transition hover:bg-[#e2b68a]"
            >
              Photo Menu
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-stone-200 md:hidden"
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-white/10 bg-[#171311]/95 p-5 backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-3 text-sm font-semibold text-stone-200">
              <a
                href="#craft"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-white/5"
              >
                The Craft &amp; Roastery
              </a>
              <a
                href="#tasting"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-white/5"
              >
                Signature Menu &amp; Offers
              </a>
              <a
                href="#spaces"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-white/5"
              >
                Our Spaces
              </a>
              <a
                href="#reserve"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-white/5"
              >
                Book a Table
              </a>
            </div>
          </div>
        )}
      </header>

      {/* SECTION 1: CINEMATIC EDITORIAL HERO */}
      <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
        {/* Subtle radial glow */}
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[#D4A373]/12 blur-[120px]" />

        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4A373]/30 bg-[#D4A373]/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#D4A373]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Open Today • {settings.openHours}
            </div>

            <h1
              className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-[#F4EFEA] sm:text-6xl lg:text-[64px]"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              Where Slow Mornings Meet{" "}
              <span className="italic text-[#D4A373]">Single-Origin</span>{" "}
              Craft.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-stone-300 sm:text-base">
              {settings.tagline}. Small-batch Indian &amp; Ethiopian roasts,
              hand-laminated croissants baked at dawn, and an acoustic sanctuary
              in the heart of the neighborhood.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-[#D4A373] px-7 py-3.5 text-sm font-bold text-[#0F0D0C] shadow-lg shadow-[#D4A373]/20 transition hover:bg-[#e5b98c]"
              >
                Explore Visual Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#reserve"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-semibold text-[#F4EFEA] backdrop-blur-xs transition hover:bg-white/10"
              >
                Reserve a Table
              </a>
            </div>

            {/* Editorial Metrics */}
            <div className="mt-12 grid grid-cols-3 gap-4 border-t border-white/10 pt-7 sm:max-w-lg">
              <div>
                <p
                  className="text-2xl font-bold text-[#D4A373] sm:text-3xl"
                  style={{ fontFamily: "var(--font-playfair), serif" }}
                >
                  18h
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-stone-400">
                  Cold Steeped
                </p>
              </div>
              <div>
                <p
                  className="text-2xl font-bold text-[#D4A373] sm:text-3xl"
                  style={{ fontFamily: "var(--font-playfair), serif" }}
                >
                  100%
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-stone-400">
                  Arabica Lots
                </p>
              </div>
              <div>
                <p
                  className="text-2xl font-bold text-[#D4A373] sm:text-3xl"
                  style={{ fontFamily: "var(--font-playfair), serif" }}
                >
                  6 AM
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-stone-400">
                  Oven Fresh Daily
                </p>
              </div>
            </div>
          </div>

          {/* Right Overlapping Photographic Stack */}
          <div className="relative lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] border border-white/10 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80"
                alt={settings.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F0D0C]/80 via-transparent to-transparent" />

              {/* Floating Glass Badge */}
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/15 bg-[#171311]/75 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#D4A373]">
                      Roaster&apos;s Note
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      Chikmagalur Washed Peaberry
                    </p>
                    <p className="text-xs text-stone-300">
                      Notes of toasted almond &amp; dark cocoa
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D4A373]/20 text-[#D4A373]">
                    <Sparkles className="h-5 w-5" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: INFINITE MARQUEE STRIP */}
      <div className="overflow-hidden border-y border-white/10 bg-[#171311] py-3.5">
        <div className="animate-marquee flex items-center gap-8 text-xs font-semibold uppercase tracking-[0.22em] text-[#D4A373]">
          {[1, 2].map((loop) => (
            <div key={loop} className="flex items-center gap-8">
              <span>Single-Origin Espresso</span>
              <span className="text-white/25">•</span>
              <span>Hand-Laminated Croissants</span>
              <span className="text-white/25">•</span>
              <span>18-Hour Cold Brew</span>
              <span className="text-white/25">•</span>
              <span>Sunlit Courtyard</span>
              <span className="text-white/25">•</span>
              <span>Artisan Sourdough</span>
              <span className="text-white/25">•</span>
              <span>Vinyl Listening Corner</span>
              <span className="text-white/25">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: INTERACTIVE BREWING CRAFT (WARM ALABASTER CONTRAST SECTION) */}
      <section
        id="craft"
        className="bg-[#F4EFEA] py-20 text-[#1E1B18] sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9C6644]">
              Our Philosophy &amp; Craft
            </span>
            <h2
              className="mt-2 text-3xl font-bold tracking-tight text-[#1E1B18] sm:text-5xl"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              Every Extraction, Dialed to Perfection.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
              Select a brewing method below to explore our beans, extraction
              temperatures, and tasting profiles.
            </p>
          </div>

          {/* Method Selector Pills */}
          <div className="mt-8 flex flex-wrap gap-2.5">
            {BREW_METHODS.map((method) => {
              const isActive = method.id === activeBrew.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setActiveBrewId(method.id)}
                  className={`rounded-full px-5 py-2.5 text-xs font-bold tracking-wide transition sm:text-sm ${
                    isActive
                      ? "bg-[#1E1B18] text-[#F4EFEA] shadow-md"
                      : "border border-stone-300 bg-white text-stone-700 hover:border-stone-900"
                  }`}
                >
                  {method.name}
                </button>
              );
            })}
          </div>

          {/* Interactive Craft Showcase Card */}
          <div className="mt-8 grid grid-cols-1 overflow-hidden rounded-[32px] border border-stone-200 bg-white shadow-xl lg:grid-cols-12">
            <div className="relative h-72 lg:col-span-6 lg:h-auto">
              <img
                src={activeBrew.image}
                alt={activeBrew.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                  <Leaf className="h-3.5 w-3.5" />
                  {activeBrew.origin}
                </span>
                <h3
                  className="mt-4 text-2xl font-bold text-[#1E1B18] sm:text-3xl"
                  style={{ fontFamily: "var(--font-playfair), serif" }}
                >
                  {activeBrew.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">
                  {activeBrew.description}
                </p>

                <div className="mt-6 rounded-2xl bg-[#FAF7F2] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Tasting Notes
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#9C6644]">
                    {activeBrew.notes}
                  </p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-stone-100 pt-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Water Temp
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold text-stone-900">
                    {activeBrew.temp}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Brew Time
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold text-stone-900">
                    {activeBrew.time}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: LIVE OFFERS & SIGNATURE MENU PREVIEW (OBSIDIAN DARK) */}
      <section id="tasting" className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4A373]">
                Curated Tasting Menu
              </span>
              <h2
                className="mt-2 text-3xl font-bold tracking-tight text-[#F4EFEA] sm:text-5xl"
                style={{ fontFamily: "var(--font-playfair), serif" }}
              >
                Today&apos;s Specials &amp; Signatures
              </h2>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-[#D4A373]/40 bg-[#D4A373]/10 px-5 py-2.5 text-xs font-bold text-[#D4A373] transition hover:bg-[#D4A373] hover:text-[#0F0D0C]"
            >
              Open Full Photo Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Active Running Offers */}
          {activeOffers.length > 0 && (
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {activeOffers.map((offer) => (
                <Link
                  key={offer.id}
                  href="/"
                  className="group relative h-64 overflow-hidden rounded-3xl border border-white/10 bg-[#171311]"
                >
                  <img
                    src={offer.image}
                    alt={offer.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <div className="flex items-center justify-between gap-2">
                      {offer.badge && (
                        <span className="rounded-full bg-[#D4A373] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0F0D0C]">
                          {offer.badge}
                        </span>
                      )}
                      {offer.priceText && (
                        <span className="text-sm font-extrabold text-[#D4A373]">
                          {offer.priceText}
                        </span>
                      )}
                    </div>
                    <h3
                      className="mt-2 text-lg font-bold text-white"
                      style={{ fontFamily: "var(--font-playfair), serif" }}
                    >
                      {offer.title}
                    </h3>
                    {offer.subtitle && (
                      <p className="mt-1 line-clamp-2 text-xs text-stone-300">
                        {offer.subtitle}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Featured Dishes Staggered Grid */}
          {featuredItems.length > 0 && (
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredItems.map((item) => (
                <Link
                  key={item.id}
                  href="/"
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-[#171311] p-3.5 transition hover:border-[#D4A373]/40 hover:bg-[#1E1916]"
                >
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-900">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-sm font-bold text-[#F4EFEA]">
                        {item.name}
                      </h3>
                      <span className="shrink-0 text-sm font-extrabold text-[#D4A373]">
                        {settings.currency}
                        {item.price}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-stone-400">
                      {item.description}
                    </p>
                    {item.tag && (
                      <span className="mt-2 inline-block text-[10px] font-semibold uppercase tracking-wider text-[#D4A373]">
                        ★ {item.tag}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: THE SPACES (INTERACTIVE ARCHITECTURAL SHOWCASE) */}
      <section
        id="spaces"
        className="border-y border-white/10 bg-[#171311] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4A373]">
                Designed For Comfort
              </span>
              <h2
                className="mt-2 text-3xl font-bold text-[#F4EFEA] sm:text-4xl"
                style={{ fontFamily: "var(--font-playfair), serif" }}
              >
                Three Distinct Corners to Unwind.
              </h2>

              <div className="mt-7 space-y-3">
                {SPACES.map((space) => {
                  const selected = space.id === activeSpace.id;
                  return (
                    <button
                      key={space.id}
                      type="button"
                      onClick={() => setActiveSpaceId(space.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        selected
                          ? "border-[#D4A373] bg-[#241E1A]"
                          : "border-white/10 bg-white/[0.02] hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white sm:text-base">
                          {space.title}
                        </h3>
                        <ArrowRight
                          className={`h-4 w-4 transition ${
                            selected ? "text-[#D4A373]" : "text-stone-500"
                          }`}
                        />
                      </div>
                      <p className="mt-1 text-xs text-stone-400">
                        {space.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap gap-3 text-xs text-stone-300">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5">
                  <Wifi className="h-3.5 w-3.5 text-[#D4A373]" />
                  1Gbps Wi-Fi
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5">
                  <Disc3 className="h-3.5 w-3.5 text-[#D4A373]" />
                  Analog Vinyl
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5">
                  <Sun className="h-3.5 w-3.5 text-[#D4A373]" />
                  Garden Patio
                </span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-[32px] border border-white/10">
                <img
                  src={activeSpace.image}
                  alt={activeSpace.title}
                  className="h-[360px] w-full object-cover sm:h-[440px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <h3
                    className="text-2xl font-bold text-white"
                    style={{ fontFamily: "var(--font-playfair), serif" }}
                  >
                    {activeSpace.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-xs leading-relaxed text-stone-200 sm:text-sm">
                    {activeSpace.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {activeSpace.perks.map((perk) => (
                      <span
                        key={perk}
                        className="rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-medium text-amber-100 backdrop-blur-xs"
                      >
                        {perk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: GUEST VOICES (REVIEWS) */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4A373]">
              Community Love
            </span>
            <h2
              className="mt-2 text-3xl font-bold text-[#F4EFEA] sm:text-4xl"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              Stories From Our Tables
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {REVIEWS.map((rev, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#171311] p-6"
              >
                <div>
                  <div className="flex gap-1 text-[#D4A373]">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-stone-300">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-6 border-t border-white/10 pt-4">
                  <p className="text-xs font-bold text-white">{rev.author}</p>
                  <p className="text-[11px] text-stone-400">{rev.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: TABLE RESERVATION & VISIT US */}
      <section
        id="reserve"
        className="bg-[#F4EFEA] py-20 text-[#1E1B18] sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9C6644]">
              Reserve &amp; Visit
            </span>
            <h2
              className="mt-2 text-3xl font-bold text-[#1E1B18] sm:text-4xl"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              Save Your Favorite Corner.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Planning a weekend brunch, coffee catch-up, or quiet work
              session? Book a table in seconds or walk right in.
            </p>

            <div className="mt-8 space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
              {settings.openHours && (
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#9C6644]" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                      Hours
                    </p>
                    <p className="text-sm font-semibold text-stone-900">
                      {settings.openHours}
                    </p>
                  </div>
                </div>
              )}

              {settings.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9C6644]" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                      Location
                    </p>
                    <p className="text-sm font-semibold text-stone-900">
                      {settings.address}
                    </p>
                  </div>
                </div>
              )}

              {settings.phone && (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#9C6644]" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                        Phone
                      </p>
                      <p className="text-sm font-semibold text-stone-900">
                        {settings.phone}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1 text-[11px] font-semibold text-stone-600 hover:bg-stone-100"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedPhone ? "Copied" : "Copy"}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[32px] border border-stone-200 bg-white p-6 shadow-xl sm:p-9">
              {resConfirmed ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3
                    className="mt-4 text-2xl font-bold text-stone-900"
                    style={{ fontFamily: "var(--font-playfair), serif" }}
                  >
                    Table Request Received!
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
                    Thank you, <strong>{resName}</strong>. We&apos;ve noted your
                    preference for <strong>{resGuests}</strong> in the{" "}
                    <strong>{resZone}</strong> at <strong>{resTime}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setResConfirmed(false);
                      setResName("");
                    }}
                    className="mt-6 rounded-full bg-[#1E1B18] px-6 py-2.5 text-xs font-bold text-white"
                  >
                    Make Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReservationSubmit} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3
                      className="text-xl font-bold text-stone-900"
                      style={{ fontFamily: "var(--font-playfair), serif" }}
                    >
                      Book a Table
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9C6644]">
                      <Flame className="h-3.5 w-3.5" />
                      Instant Request
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={resName}
                        onChange={(e) => setResName(e.target.value)}
                        placeholder="e.g., Arjun Menon"
                        className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        Party Size
                      </label>
                      <div className="relative">
                        <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <select
                          value={resGuests}
                          onChange={(e) => setResGuests(e.target.value)}
                          className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-stone-900 focus:outline-none"
                        >
                          <option>1 Guest</option>
                          <option>2 Guests</option>
                          <option>4 Guests</option>
                          <option>6+ Guests</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        Date
                      </label>
                      <div className="relative">
                        <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <input
                          type="date"
                          value={resDate}
                          onChange={(e) => setResDate(e.target.value)}
                          className="w-full rounded-xl border border-stone-200 py-2.5 pl-9 pr-3 text-sm focus:border-stone-900 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        Time Slot
                      </label>
                      <select
                        value={resTime}
                        onChange={(e) => setResTime(e.target.value)}
                        className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
                      >
                        <option>9:00 AM</option>
                        <option>10:30 AM</option>
                        <option>1:00 PM</option>
                        <option>4:30 PM</option>
                        <option>7:30 PM</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        Seating Zone
                      </label>
                      <select
                        value={resZone}
                        onChange={(e) => setResZone(e.target.value)}
                        className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
                      >
                        <option>Sunlit Courtyard</option>
                        <option>The Roastery Bar</option>
                        <option>Vinyl &amp; Work Lounge</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#1E1B18] py-3.5 text-sm font-bold text-[#F4EFEA] transition hover:bg-[#342E29]"
                  >
                    Confirm Table Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ARCHITECTURAL FOOTER */}
      <footer className="border-t border-white/10 bg-[#0F0D0C] py-14 text-stone-400">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2
                className="text-3xl font-bold tracking-tight text-[#F4EFEA] sm:text-5xl"
                style={{ fontFamily: "var(--font-playfair), serif" }}
              >
                {settings.name}
              </h2>
              <p className="mt-2 text-xs text-stone-400">
                {settings.address} • {settings.openHours}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <Link href="/" className="text-[#D4A373] hover:underline">
                Digital Photo Menu
              </Link>
              <Link href="/admin" className="hover:text-white">
                Admin Dashboard
              </Link>
              <a
                href="#reserve"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Book a Table
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
