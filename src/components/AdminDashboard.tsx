"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Coffee,
  Download,
  ExternalLink,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  QrCode,
  Settings,
  Sparkles,
  Tags,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import type {
  CafeSettings,
  Category,
  MenuData,
  MenuItem,
  OfferSlide,
} from "@/types/menu";

type AdminTab = "items" | "offers" | "categories" | "settings" | "qr";

interface OfferFormState {
  id?: string;
  title: string;
  subtitle: string;
  badge: string;
  priceText: string;
  image: string;
  active: boolean;
}

interface ItemFormState {
  id?: string;
  name: string;
  categoryId: string;
  price: string;
  description: string;
  image: string;
  isVeg: boolean;
  tag: string;
  available: boolean;
}

export default function AdminDashboard() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [data, setData] = useState<MenuData | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("items");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Item modal state
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [itemForm, setItemForm] = useState<ItemFormState>({
    name: "",
    categoryId: "",
    price: "",
    description: "",
    image: "",
    isVeg: true,
    tag: "",
    available: true,
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [itemCategoryFilter, setItemCategoryFilter] = useState<string>("all");

  // Offer modal state
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [offerForm, setOfferForm] = useState<OfferFormState>({
    title: "",
    subtitle: "",
    badge: "Today's Special",
    priceText: "",
    image: "",
    active: true,
  });
  const [uploadingOfferImage, setUploadingOfferImage] = useState(false);

  // Category state
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState("");

  // Settings state
  const [settingsForm, setSettingsForm] = useState<CafeSettings>({
    name: "",
    tagline: "",
    currency: "₹",
    address: "",
    phone: "",
    openHours: "",
  });

  // QR Code state
  const [qrUrl, setQrUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const loadMenu = useCallback(async () => {
    const res = await fetch("/api/menu", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as MenuData;
      setData(json);
      setSettingsForm(json.settings);
    }
  }, []);

  useEffect(() => {
    async function checkAuth() {
      try {
        if (typeof window !== "undefined") {
          setQrUrl((prev) => prev || window.location.origin);
        }
        const res = await fetch("/api/auth/login", { cache: "no-store" });
        const json = (await res.json()) as { authenticated: boolean };
        setAuthenticated(json.authenticated);
        if (json.authenticated) {
          await loadMenu();
        }
      } finally {
        setAuthChecked(true);
      }
    }
    checkAuth();
  }, [loadMenu]);

  useEffect(() => {
    if (!qrUrl) return;
    QRCode.toDataURL(qrUrl, {
      width: 512,
      margin: 2,
      color: {
        dark: "#1E1B18",
        light: "#FFFFFF",
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [qrUrl]);

  const sortedCategories = useMemo(() => {
    if (!data) return [];
    return [...data.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  }, [data]);

  const filteredItems = useMemo(() => {
    if (!data) return [];
    if (itemCategoryFilter === "all") return data.items;
    return data.items.filter((i) => i.categoryId === itemCategoryFilter);
  }, [data, itemCategoryFilter]);

  async function persistMenu(
    next: Partial<MenuData>,
    message: string
  ): Promise<boolean> {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/menu", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return false;
      }
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        showToast(err.error || "Error saving changes");
        return false;
      }
      const updated = (await res.json()) as MenuData;
      setData(updated);
      setSettingsForm(updated.settings);
      showToast(message);
      return true;
    } catch {
      showToast("Error saving changes");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setAuthError("Incorrect password. Please try again.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadMenu();
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/login", { method: "DELETE" });
    setAuthenticated(false);
    setData(null);
  }

  function openAddItemModal() {
    setItemForm({
      name: "",
      categoryId: sortedCategories[0]?.id ?? "",
      price: "",
      description: "",
      image: "",
      isVeg: true,
      tag: "",
      available: true,
    });
    setItemModalOpen(true);
  }

  function openEditItemModal(item: MenuItem) {
    setItemForm({
      id: item.id,
      name: item.name,
      categoryId: item.categoryId,
      price: String(item.price),
      description: item.description,
      image: item.image,
      isVeg: item.isVeg,
      tag: item.tag ?? "",
      available: item.available,
    });
    setItemModalOpen(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        showToast(err.error || "Image upload failed");
        return;
      }
      const json = (await res.json()) as { url: string };
      setItemForm((prev) => ({ ...prev, image: json.url }));
      showToast("Photo uploaded");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSaveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    const priceNum = Number(itemForm.price);
    if (!itemForm.name.trim() || !itemForm.categoryId || Number.isNaN(priceNum)) {
      showToast("Please fill name, category, and valid price");
      return;
    }

    const nextItem: MenuItem = {
      id: itemForm.id ?? `item-${Date.now()}`,
      name: itemForm.name.trim(),
      categoryId: itemForm.categoryId,
      price: priceNum,
      description: itemForm.description.trim(),
      image: itemForm.image.trim(),
      isVeg: itemForm.isVeg,
      tag: itemForm.tag.trim(),
      available: itemForm.available,
    };

    const nextItems = itemForm.id
      ? data.items.map((i) => (i.id === itemForm.id ? nextItem : i))
      : [nextItem, ...data.items];

    setItemModalOpen(false);
    await persistMenu(
      { items: nextItems },
      itemForm.id ? "Dish updated" : "Dish added"
    );
  }

  async function handleToggleAvailable(item: MenuItem) {
    if (!data) return;
    const nextItems = data.items.map((i) =>
      i.id === item.id ? { ...i, available: !i.available } : i
    );
    await persistMenu(
      { items: nextItems },
      item.available ? "Marked unavailable" : "Marked available"
    );
  }

  async function handleDeleteItem(id: string) {
    if (!data) return;
    if (!window.confirm("Delete this dish from the menu?")) return;
    const nextItems = data.items.filter((i) => i.id !== id);
    await persistMenu({ items: nextItems }, "Dish deleted");
  }

  function openAddOfferModal() {
    setOfferForm({
      title: "",
      subtitle: "",
      badge: "Today's Special",
      priceText: "",
      image: "",
      active: true,
    });
    setOfferModalOpen(true);
  }

  function openEditOfferModal(offer: OfferSlide) {
    setOfferForm({
      id: offer.id,
      title: offer.title,
      subtitle: offer.subtitle,
      badge: offer.badge,
      priceText: offer.priceText ?? "",
      image: offer.image,
      active: offer.active,
    });
    setOfferModalOpen(true);
  }

  async function handleOfferImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingOfferImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        showToast(err.error || "Image upload failed");
        return;
      }
      const json = (await res.json()) as { url: string };
      setOfferForm((prev) => ({ ...prev, image: json.url }));
      showToast("Offer photo uploaded");
    } finally {
      setUploadingOfferImage(false);
    }
  }

  async function handleSaveOffer(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    if (!offerForm.title.trim() || !offerForm.image.trim()) {
      showToast("Please add offer title and photo");
      return;
    }

    const nextOffer: OfferSlide = {
      id: offerForm.id ?? `offer-${Date.now()}`,
      title: offerForm.title.trim(),
      subtitle: offerForm.subtitle.trim(),
      badge: offerForm.badge.trim(),
      priceText: offerForm.priceText.trim(),
      image: offerForm.image.trim(),
      active: offerForm.active,
    };

    const currentOffers = data.offers ?? [];
    const nextOffers = offerForm.id
      ? currentOffers.map((o) => (o.id === offerForm.id ? nextOffer : o))
      : [nextOffer, ...currentOffers];

    setOfferModalOpen(false);
    await persistMenu(
      { offers: nextOffers },
      offerForm.id ? "Offer updated" : "Offer added"
    );
  }

  async function handleToggleOfferActive(offer: OfferSlide) {
    if (!data) return;
    const nextOffers = (data.offers ?? []).map((o) =>
      o.id === offer.id ? { ...o, active: !o.active } : o
    );
    await persistMenu(
      { offers: nextOffers },
      offer.active ? "Offer hidden" : "Offer activated"
    );
  }

  async function handleDeleteOffer(id: string) {
    if (!data) return;
    if (!window.confirm("Delete this offer banner?")) return;
    const nextOffers = (data.offers ?? []).filter((o) => o.id !== id);
    await persistMenu({ offers: nextOffers }, "Offer deleted");
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!data || !newCategoryName.trim()) return;
    const maxOrder = data.categories.reduce(
      (max, c) => Math.max(max, c.sortOrder),
      0
    );
    const nextCategories: Category[] = [
      ...data.categories,
      {
        id: `cat-${Date.now()}`,
        name: newCategoryName.trim(),
        sortOrder: maxOrder + 1,
      },
    ];
    setNewCategoryName("");
    await persistMenu({ categories: nextCategories }, "Category added");
  }

  async function handleSaveCategoryName(id: string) {
    if (!data || !editingCatName.trim()) return;
    const nextCategories = data.categories.map((c) =>
      c.id === id ? { ...c, name: editingCatName.trim() } : c
    );
    setEditingCatId(null);
    await persistMenu({ categories: nextCategories }, "Category renamed");
  }

  async function handleMoveCategory(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sortedCategories.length) return;
    const reordered = [...sortedCategories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const normalized = reordered.map((cat, idx) => ({
      ...cat,
      sortOrder: idx + 1,
    }));
    await persistMenu({ categories: normalized }, "Category order updated");
  }

  async function handleDeleteCategory(id: string) {
    if (!data) return;
    const count = data.items.filter((i) => i.categoryId === id).length;
    const msg =
      count > 0
        ? `This category has ${count} item(s). Deleting it will also remove those items. Continue?`
        : "Delete this category?";
    if (!window.confirm(msg)) return;
    const nextCategories = data.categories.filter((c) => c.id !== id);
    const nextItems = data.items.filter((i) => i.categoryId !== id);
    await persistMenu(
      { categories: nextCategories, items: nextItems },
      "Category deleted"
    );
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    await persistMenu({ settings: settingsForm }, "Café settings saved");
  }

  function handleDownloadQr() {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${(data?.settings.name || "cafe-menu")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-qr.png`;
    link.click();
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-amber-900" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4">
        <div className="w-full max-w-sm rounded-3xl border border-stone-200 bg-white p-7 shadow-lg">
          <div className="mb-5 flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-900 text-amber-50">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-stone-900">
              Café Admin Login
            </h1>
            <p className="mt-1 text-xs text-stone-500">
              Manage your menu items, photos, prices &amp; QR code
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Admin Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-amber-800 focus:outline-none"
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2C1E16] py-2.5 text-sm font-semibold text-white transition hover:bg-[#3D281D] disabled:opacity-60"
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In
            </button>
          </form>

          <div className="mt-5 border-t border-stone-100 pt-4 text-center">
            <p className="text-[11px] text-stone-400">
              Default local password: <code className="font-mono text-stone-600">cafe1234</code>
            </p>
            <Link
              href="/"
              className="mt-2 inline-block text-xs font-medium text-amber-900 hover:underline"
            >
              ← Back to Customer Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF7F2] pb-20">
      {/* Top Bar */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2C1E16] text-amber-100">
              <Coffee className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-stone-900">
                {data?.settings.name || "Café Admin"}
              </h1>
              <p className="text-[11px] text-stone-500">Menu Management</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              View Menu
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="no-scrollbar mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 sm:px-6">
          {(
            [
              { id: "items", label: "Menu Items", icon: Utensils },
              { id: "offers", label: "Offers & Specials", icon: Sparkles },
              { id: "categories", label: "Categories", icon: Tags },
              { id: "settings", label: "Café Info", icon: Settings },
              { id: "qr", label: "QR Code", icon: QrCode },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
                  active
                    ? "border-amber-900 text-amber-900"
                    : "border-transparent text-stone-500 hover:text-stone-800"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        {/* TAB 1: MENU ITEMS */}
        {activeTab === "items" && data && (
          <div>
            <div className="mb-5 flex items-center justify-between gap-2">
              <select
                value={itemCategoryFilter}
                onChange={(e) => setItemCategoryFilter(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 focus:border-amber-800 focus:outline-none sm:w-56 sm:flex-none"
              >
                <option value="all">All Categories ({data.items.length})</option>
                {sortedCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                onClick={openAddItemModal}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#2C1E16] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#3D281D] sm:px-4"
              >
                <Plus className="h-4 w-4" />
                Add Dish
              </button>
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                <p className="text-sm font-medium text-stone-600">
                  No dishes in this category yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {filteredItems.map((item) => {
                  const catName =
                    data.categories.find((c) => c.id === item.categoryId)?.name ||
                    "Uncategorized";
                  return (
                    <div
                      key={item.id}
                      className="flex min-w-0 gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-xs sm:gap-3.5 sm:p-3.5"
                    >
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-100 sm:h-24 sm:w-24">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-stone-300">
                            <Coffee className="h-7 w-7" />
                          </div>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="truncate text-sm font-bold text-stone-900">
                              {item.name}
                            </h3>
                            <span className="shrink-0 text-sm font-bold text-amber-900">
                              {data.settings.currency}
                              {item.price}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] font-medium text-stone-500">
                            {catName} • {item.isVeg ? "Veg" : "Non-Veg"}
                            {item.tag ? ` • ${item.tag}` : ""}
                          </p>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <button
                            onClick={() => handleToggleAvailable(item)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                              item.available
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                            }`}
                          >
                            {item.available ? "Available" : "Unavailable"}
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditItemModal(item)}
                              aria-label="Edit dish"
                              className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              aria-label="Delete dish"
                              className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: OFFERS & SPECIALS */}
        {activeTab === "offers" && data && (
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-stone-900">
                  Running Offers &amp; Today&apos;s Specials Slider
                </h2>
                <p className="text-xs text-stone-500">
                  Active slides appear in the auto-sliding banner at the top of
                  the customer menu.
                </p>
              </div>
              <button
                onClick={openAddOfferModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2C1E16] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#3D281D]"
              >
                <Plus className="h-4 w-4" />
                Add Offer Slide
              </button>
            </div>

            {(data.offers ?? []).length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                <p className="text-sm font-medium text-stone-600">
                  No offer slides yet. Add up to 3 slides to showcase today&apos;s
                  specials!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(data.offers ?? []).map((offer) => (
                  <div
                    key={offer.id}
                    className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs"
                  >
                    <div className="relative h-36 w-full bg-stone-100">
                      {offer.image && (
                        <img
                          src={offer.image}
                          alt={offer.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                      {offer.badge && (
                        <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-stone-950">
                          {offer.badge}
                        </span>
                      )}
                      {offer.priceText && (
                        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
                          {offer.priceText}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-stone-900">{offer.title}</h3>
                      {offer.subtitle && (
                        <p className="mt-1 line-clamp-2 text-xs text-stone-500">
                          {offer.subtitle}
                        </p>
                      )}
                      <div className="mt-3 flex items-center justify-between">
                        <button
                          onClick={() => handleToggleOfferActive(offer)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                            offer.active
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                          }`}
                        >
                          {offer.active ? "Active in Slider" : "Hidden"}
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditOfferModal(offer)}
                            aria-label="Edit offer"
                            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteOffer(offer.id)}
                            aria-label="Delete offer"
                            className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CATEGORIES */}
        {activeTab === "categories" && data && (
          <div className="mx-auto max-w-xl">
            <form onSubmit={handleAddCategory} className="mb-5 flex gap-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category (e.g., Smoothies)"
                className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm focus:border-amber-800 focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#2C1E16] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3D281D]"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </form>

            <div className="space-y-2.5">
              {sortedCategories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3"
                >
                  {editingCatId === cat.id ? (
                    <div className="flex flex-1 items-center gap-2">
                      <input
                        type="text"
                        value={editingCatName}
                        onChange={(e) => setEditingCatName(e.target.value)}
                        className="flex-1 rounded-lg border border-stone-300 px-2.5 py-1 text-sm focus:border-amber-800 focus:outline-none"
                      />
                      <button
                        onClick={() => handleSaveCategoryName(cat.id)}
                        className="rounded-lg bg-emerald-600 p-1.5 text-white"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setEditingCatId(null)}
                        className="rounded-lg bg-stone-100 p-1.5 text-stone-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-stone-900">
                          {cat.name}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          {
                            data.items.filter((i) => i.categoryId === cat.id)
                              .length
                          }{" "}
                          items
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleMoveCategory(idx, -1)}
                          disabled={idx === 0}
                          className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 disabled:opacity-30"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleMoveCategory(idx, 1)}
                          disabled={idx === sortedCategories.length - 1}
                          className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 disabled:opacity-30"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setEditingCatName(cat.name);
                          }}
                          className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: CAFE SETTINGS */}
        {activeTab === "settings" && data && (
          <form
            onSubmit={handleSaveSettings}
            className="mx-auto max-w-xl space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs"
          >
            <h2 className="text-base font-bold text-stone-900">
              Café Details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Café Name
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.name}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, name: e.target.value }))
                  }
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Currency
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.currency}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, currency: e.target.value }))
                  }
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Tagline
              </label>
              <input
                type="text"
                value={settingsForm.tagline}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, tagline: e.target.value }))
                }
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Open Hours
                </label>
                <input
                  type="text"
                  value={settingsForm.openHours}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      openHours: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Phone
                </label>
                <input
                  type="text"
                  value={settingsForm.phone}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, phone: e.target.value }))
                  }
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Address
              </label>
              <input
                type="text"
                value={settingsForm.address}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, address: e.target.value }))
                }
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#2C1E16] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3D281D] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Café Info"}
            </button>
          </form>
        )}

        {/* TAB 4: QR CODE */}
        {activeTab === "qr" && (
          <div className="mx-auto max-w-md rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-xs">
            <h2 className="text-base font-bold text-stone-900">
              Table QR Code
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Print and place this QR code on café tables so customers can scan
              and view the photo menu instantly.
            </p>

            <div className="mt-4 text-left">
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Menu URL (encoded in QR)
              </label>
              <input
                type="url"
                value={qrUrl}
                onChange={(e) => setQrUrl(e.target.value)}
                placeholder="https://your-cafe-menu.com"
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs focus:border-amber-800 focus:outline-none"
              />
            </div>

            {qrDataUrl && (
              <div className="my-6 inline-block rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                <img
                  src={qrDataUrl}
                  alt="Café Menu QR Code"
                  className="mx-auto h-56 w-56"
                />
                <p className="mt-2 text-xs font-bold text-stone-800">
                  {data?.settings.name}
                </p>
                <p className="text-[10px] text-stone-400">Scan for Menu</p>
              </div>
            )}

            <div>
              <button
                onClick={handleDownloadQr}
                disabled={!qrDataUrl}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2C1E16] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3D281D] disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Download QR Code (PNG)
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Add / Edit Dish Modal */}
      {itemModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setItemModalOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">
                {itemForm.id ? "Edit Dish" : "Add New Dish"}
              </h2>
              <button
                onClick={() => setItemModalOpen(false)}
                className="rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4">
              {/* Image Upload & URL */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                  Dish Photo
                </label>
                <div className="flex items-center gap-3">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                    {itemForm.image ? (
                      <img
                        src={itemForm.image}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-stone-300">
                        <ImagePlus className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100">
                      {uploadingImage ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      {uploadingImage ? "Uploading..." : "Upload Photo"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={itemForm.image}
                      onChange={(e) =>
                        setItemForm((f) => ({ ...f, image: e.target.value }))
                      }
                      placeholder="Or paste image URL (https://...)"
                      className="w-full rounded-xl border border-stone-200 px-3 py-1.5 text-xs focus:border-amber-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Dish Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={itemForm.name}
                    onChange={(e) =>
                      setItemForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder="e.g., Iced Matcha Latte"
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Price ({data?.settings.currency || "₹"}) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={itemForm.price}
                    onChange={(e) =>
                      setItemForm((f) => ({ ...f, price: e.target.value }))
                    }
                    placeholder="250"
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Category *
                  </label>
                  <select
                    value={itemForm.categoryId}
                    onChange={(e) =>
                      setItemForm((f) => ({ ...f, categoryId: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                  >
                    {sortedCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Badge / Tag (optional)
                  </label>
                  <input
                    type="text"
                    value={itemForm.tag}
                    onChange={(e) =>
                      setItemForm((f) => ({ ...f, tag: e.target.value }))
                    }
                    placeholder="Bestseller, Chef's Special..."
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={itemForm.description}
                  onChange={(e) =>
                    setItemForm((f) => ({ ...f, description: e.target.value }))
                  }
                  placeholder="Short appetizing description..."
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={itemForm.isVeg}
                    onChange={(e) =>
                      setItemForm((f) => ({ ...f, isVeg: e.target.checked }))
                    }
                    className="h-4 w-4 accent-emerald-600"
                  />
                  Vegetarian
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={itemForm.available}
                    onChange={(e) =>
                      setItemForm((f) => ({
                        ...f,
                        available: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-amber-900"
                  />
                  Available Now
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={() => setItemModalOpen(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#2C1E16] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3D281D] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Dish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Offer Modal */}
      {offerModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setOfferModalOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">
                {offerForm.id ? "Edit Offer Slide" : "Add Offer Slide"}
              </h2>
              <button
                onClick={() => setOfferModalOpen(false)}
                className="rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOffer} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                  Offer Banner Photo *
                </label>
                <div className="flex items-center gap-3">
                  <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                    {offerForm.image ? (
                      <img
                        src={offerForm.image}
                        alt="Offer Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-stone-300">
                        <ImagePlus className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100">
                      {uploadingOfferImage ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      {uploadingOfferImage ? "Uploading..." : "Upload Photo"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleOfferImageUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={offerForm.image}
                      onChange={(e) =>
                        setOfferForm((f) => ({ ...f, image: e.target.value }))
                      }
                      placeholder="Or paste image URL (https://...)"
                      className="w-full rounded-xl border border-stone-200 px-3 py-1.5 text-xs focus:border-amber-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Offer / Special Title *
                </label>
                <input
                  type="text"
                  required
                  value={offerForm.title}
                  onChange={(e) =>
                    setOfferForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="e.g., Caramel Croissant & Latte Combo"
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Badge Text
                  </label>
                  <input
                    type="text"
                    value={offerForm.badge}
                    onChange={(e) =>
                      setOfferForm((f) => ({ ...f, badge: e.target.value }))
                    }
                    placeholder="Today's Special / Happy Hours"
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Price / Discount Pill
                  </label>
                  <input
                    type="text"
                    value={offerForm.priceText}
                    onChange={(e) =>
                      setOfferForm((f) => ({ ...f, priceText: e.target.value }))
                    }
                    placeholder="₹299 or 20% OFF"
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Subtitle / Details
                </label>
                <textarea
                  rows={2}
                  value={offerForm.subtitle}
                  onChange={(e) =>
                    setOfferForm((f) => ({ ...f, subtitle: e.target.value }))
                  }
                  placeholder="Short description of the offer..."
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-amber-800 focus:outline-none"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-stone-700">
                <input
                  type="checkbox"
                  checked={offerForm.active}
                  onChange={(e) =>
                    setOfferForm((f) => ({ ...f, active: e.target.checked }))
                  }
                  className="h-4 w-4 accent-amber-900"
                />
                Show in Customer Menu Slider
              </label>

              <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={() => setOfferModalOpen(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#2C1E16] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3D281D] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Offer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#2C1E16] px-4 py-2.5 text-xs font-semibold text-amber-50 shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
