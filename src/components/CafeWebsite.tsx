"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Coffee,
  Croissant,
  Flame,
  MapPin,
  Phone,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import type { MenuData } from "@/types/menu";

const GALLERY_IMAGES = [
  "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80",
];

export default function CafeWebsite() {
  const [data, setData] = useState<MenuData | null>(null);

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

  const featuredItems = (data?.items ?? [])
    .filter((i) => i.available && i.image)
    .slice(0, 4);

  const activeOffers = (data?.offers ?? []).filter((o) => o.active).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1E1B18]">
      {/* Navbar */}
      <nav className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/cafe" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2C1E16] text-amber-100">
              <Coffee className="h-5 w-5" />
            </span>
            <span className="text-base font-bold tracking-tight text-[#2C1E16]">
              {settings.name}
            </span>
          </Link>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <a
              href="#about"
              className="hidden text-stone-600 hover:text-stone-900 sm:inline"
            >
              About
            </a>
            <a
              href="#specials"
              className="hidden text-stone-600 hover:text-stone-900 sm:inline"
            >
              Specials
            </a>
            <a
              href="#visit"
              className="hidden text-stone-600 hover:text-stone-900 sm:inline"
            >
              Visit Us
            </a>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2C1E16] px-4 py-2 text-amber-50 transition hover:bg-[#3D281D]"
            >
              View Menu
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#2C1E16] text-amber-50">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="relative mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-28">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/15 px-3.5 py-1 text-xs font-semibold text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            Welcome to {settings.name}
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {settings.tagline || "Crafted Coffee, Warm Bakes & Slow Mornings."}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-amber-100/80 sm:text-base">
            Every cup is brewed with single-origin beans and paired with
            freshly baked pastries, wholesome breakfast plates, and a space
            designed to make you feel at home.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-bold text-stone-950 shadow-md transition hover:bg-amber-300"
            >
              <UtensilsCrossed className="h-4 w-4" />
              Explore Photo Menu
            </Link>
            <a
              href="#visit"
              className="inline-flex items-center gap-2 rounded-full border border-amber-200/40 bg-white/10 px-6 py-3 text-sm font-semibold text-amber-50 backdrop-blur-xs transition hover:bg-white/20"
            >
              Hours &amp; Location
            </a>
          </div>
        </div>
      </section>

      {/* Highlights / About */}
      <section id="about" className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xs">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-900">
              <Coffee className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-stone-900">
              Single-Origin Brews
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Roasted in small batches for rich crema, velvety micro-foam, and
              balanced flavor in every sip.
            </p>
          </div>

          <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xs">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-900">
              <Croissant className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-stone-900">
              Baked Fresh Daily
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Flaky butter croissants, artisanal sourdough toasts, and decadent
              cheesecakes straight from our oven.
            </p>
          </div>

          <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xs">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-900">
              <Flame className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-stone-900">
              Warm Ambience
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Whether you&apos;re catching up with friends, working remotely, or
              grabbing a quick espresso, there&apos;s a cozy corner for you.
            </p>
          </div>
        </div>
      </section>

      {/* Running Offers & Signature Picks */}
      <section
        id="specials"
        className="mx-auto max-w-5xl px-4 pb-14 sm:px-6"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Chef&apos;s Picks &amp; Offers
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#2C1E16]">
              Taste What&apos;s Trending
            </h2>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 hover:underline"
          >
            See Full Visual Menu
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {activeOffers.length > 0 && (
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {activeOffers.map((offer) => (
              <Link
                key={offer.id}
                href="/"
                className="group relative h-44 overflow-hidden rounded-2xl bg-[#2C1E16] shadow-sm"
              >
                <img
                  src={offer.image}
                  alt={offer.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  {offer.badge && (
                    <span className="mb-1 inline-block rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-stone-950">
                      {offer.badge}
                    </span>
                  )}
                  <h3 className="truncate text-sm font-bold text-white">
                    {offer.title}
                  </h3>
                  {offer.priceText && (
                    <span className="mt-0.5 inline-block text-xs font-extrabold text-amber-300">
                      {offer.priceText}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        {featuredItems.length > 0 && (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {featuredItems.map((item) => (
              <Link
                key={item.id}
                href="/"
                className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <h3 className="truncate text-xs font-bold text-stone-900 sm:text-sm">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs font-extrabold text-amber-900">
                    {settings.currency}
                    {item.price}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
        <h2 className="mb-4 text-xl font-extrabold text-[#2C1E16]">
          Inside Our Café
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {GALLERY_IMAGES.map((src, idx) => (
            <div
              key={idx}
              className="aspect-square overflow-hidden rounded-2xl bg-stone-200"
            >
              <img
                src={src}
                alt={`${settings.name} ambience ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 hover:scale-105"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Visit Us / Contact */}
      <section id="visit" className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <div className="rounded-3xl bg-[#2C1E16] p-7 text-amber-50 sm:p-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Visit Us Today
              </span>
              <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                {settings.name}
              </h2>
              <div className="mt-5 space-y-3 text-sm text-amber-100/85">
                {settings.openHours && (
                  <p className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-amber-300" />
                    <span>{settings.openHours}</span>
                  </p>
                )}
                {settings.address && (
                  <p className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-amber-300" />
                    <span>{settings.address}</span>
                  </p>
                )}
                {settings.phone && (
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-amber-300" />
                    <span>{settings.phone}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 rounded-2xl bg-white/10 p-6 backdrop-blur-xs md:items-end md:text-right">
              <p className="text-sm font-medium text-amber-100">
                Hungry already? Browse our full photo menu with live prices and
                daily specials.
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-bold text-stone-950 transition hover:bg-amber-300"
              >
                Open Digital Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white/60 py-6 text-center text-xs text-stone-500">
        <p>© {settings.name}. All rights reserved.</p>
        <div className="mt-2 flex items-center justify-center gap-4">
          <Link href="/" className="hover:text-stone-800 hover:underline">
            Digital Menu
          </Link>
          <Link href="/admin" className="hover:text-stone-800 hover:underline">
            Admin Panel
          </Link>
        </div>
      </footer>
    </div>
  );
}
