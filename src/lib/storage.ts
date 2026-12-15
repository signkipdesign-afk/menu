import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { list, put } from "@vercel/blob";
import type { MenuData, OfferSlide } from "@/types/menu";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "menu.json");

const DEFAULT_OFFERS: OfferSlide[] = [
  {
    id: "offer-1",
    title: "Caramel Croissant & Latte Combo",
    subtitle: "Freshly baked butter croissant paired with any signature hot coffee.",
    badge: "Today's Special",
    priceText: "₹329",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80",
    active: true,
  },
  {
    id: "offer-2",
    title: "20% Off All Cold Brews",
    subtitle: "Beat the afternoon heat with our 18-hour slow-steeped cold brews (2 PM – 5 PM).",
    badge: "Happy Hours",
    priceText: "20% OFF",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1200&q=80",
    active: true,
  },
  {
    id: "offer-3",
    title: "Chef's Berry Cheesecake Slice",
    subtitle: "Limited batch baked this morning with wild blueberry compote.",
    badge: "Limited Offer",
    priceText: "₹249",
    image:
      "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=1200&q=80",
    active: true,
  },
];

const DEFAULT_MENU_DATA: MenuData = {
  settings: {
    name: "Brew & Bloom Café",
    tagline: "Artisan Coffee, Fresh Bakes & Cozy Vibes",
    currency: "₹",
    address: "14th Main, Indiranagar, Bengaluru",
    phone: "+91 98765 43210",
    openHours: "8:00 AM – 10:30 PM",
  },
  categories: [
    { id: "cat-coffee", name: "Signature Coffee", sortOrder: 1 },
    { id: "cat-cold", name: "Iced & Cold Brews", sortOrder: 2 },
    { id: "cat-bakery", name: "Pastries & Bakery", sortOrder: 3 },
    { id: "cat-breakfast", name: "All-Day Breakfast", sortOrder: 4 },
    { id: "cat-diet", name: "Diet", sortOrder: 5 },
  ],
  items: [
    {
      id: "item-1",
      categoryId: "cat-coffee",
      name: "Velvet Flat White",
      description:
        "Double shot of single-origin Arabica espresso topped with silky micro-foamed milk.",
      price: 220,
      image:
        "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80",
      isVeg: true,
      tag: "Bestseller",
      available: true,
    },
    {
      id: "item-2",
      categoryId: "cat-coffee",
      name: "Hazelnut Cappuccino",
      description:
        "Rich espresso balanced with steamed milk, roasted hazelnut syrup, and cocoa dust.",
      price: 240,
      image:
        "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80",
      isVeg: true,
      tag: "",
      available: true,
    },
    {
      id: "item-3",
      categoryId: "cat-cold",
      name: "Iced Caramel Macchiato",
      description:
        "Chilled milk layered with espresso and house-made salted caramel drizzle over ice.",
      price: 260,
      image:
        "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",
      isVeg: true,
      tag: "Chef's Special",
      available: true,
    },
    {
      id: "item-4",
      categoryId: "cat-cold",
      name: "Citrus Tonic Cold Brew",
      description:
        "18-hour slow-steeped cold brew poured over sparkling tonic water and fresh orange zest.",
      price: 250,
      image:
        "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80",
      isVeg: true,
      tag: "Refreshing",
      available: true,
    },
    {
      id: "item-5",
      categoryId: "cat-bakery",
      name: "Butter Croissant",
      description:
        "Flaky, golden-brown French butter croissant baked fresh every morning.",
      price: 180,
      image:
        "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80",
      isVeg: true,
      tag: "Freshly Baked",
      available: true,
    },
    {
      id: "item-6",
      categoryId: "cat-bakery",
      name: "Blueberry Cheesecake",
      description:
        "Creamy baked cheesecake on a crisp biscuit base finished with wild blueberry compote.",
      price: 290,
      image:
        "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80",
      isVeg: true,
      tag: "Bestseller",
      available: true,
    },
    {
      id: "item-7",
      categoryId: "cat-breakfast",
      name: "Smashed Avocado Toast",
      description:
        "Toasted sourdough topped with seasoned Hass avocado, cherry tomatoes, feta, and chili flakes.",
      price: 340,
      image:
        "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?auto=format&fit=crop&w=800&q=80",
      isVeg: true,
      tag: "Healthy",
      available: true,
    },
    {
      id: "item-8",
      categoryId: "cat-breakfast",
      name: "Smoked Chicken Croissant Melt",
      description:
        "Warm butter croissant filled with herb-roasted chicken, melted cheddar, and honey mustard.",
      price: 360,
      image:
        "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80",
      isVeg: false,
      tag: "Chef's Special",
      available: true,
    },
    {
      id: "item-9",
      categoryId: "cat-diet",
      name: "Quinoa & Roasted Veggie Bowl",
      description:
        "High-protein tricolor quinoa with roasted zucchini, chickpeas, avocado, and lemon-tahini dressing (340 kcal).",
      price: 320,
      image:
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
      isVeg: true,
      tag: "High Protein",
      available: true,
    },
    {
      id: "item-10",
      categoryId: "cat-diet",
      name: "Grilled Herb Chicken Salad",
      description:
        "Lean herb-grilled chicken breast over baby spinach, cherry tomatoes, cucumber, and olive oil vinaigrette (290 kcal).",
      price: 350,
      image:
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
      isVeg: false,
      tag: "Low Carb",
      available: true,
    },
    {
      id: "item-11",
      categoryId: "cat-diet",
      name: "Chia Berry Greek Yogurt",
      description:
        "Unsweetened Greek yogurt layered with soaked chia seeds, fresh strawberries, blueberries, and toasted almonds (210 kcal).",
      price: 240,
      image:
        "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
      isVeg: true,
      tag: "Sugar Free",
      available: true,
    },
    {
      id: "item-12",
      categoryId: "cat-diet",
      name: "Green Detox Smoothie Bowl",
      description:
        "Spinach, avocado, green apple, and banana blended thick, topped with pumpkin seeds and kiwi (230 kcal).",
      price: 270,
      image:
        "https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=800&q=80",
      isVeg: true,
      tag: "Vegan",
      available: true,
    },
  ],
};

const BLOB_MENU_PATH = "menu-data.json";

function hasBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function readLocalSeedOrDefault(): Promise<MenuData> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as MenuData;
    if (!parsed.offers) {
      parsed.offers = DEFAULT_OFFERS;
    }
    return parsed;
  } catch {
    return { ...DEFAULT_MENU_DATA, offers: DEFAULT_OFFERS };
  }
}

export async function getMenuData(): Promise<MenuData> {
  if (hasBlobStorage()) {
    try {
      const { blobs } = await list({ prefix: BLOB_MENU_PATH, limit: 5 });
      const menuBlob = blobs.find((b) => b.pathname === BLOB_MENU_PATH);
      if (menuBlob) {
        const res = await fetch(`${menuBlob.url}?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const parsed = (await res.json()) as MenuData;
          if (!parsed.offers) parsed.offers = DEFAULT_OFFERS;
          return parsed;
        }
      }
      const seeded = await readLocalSeedOrDefault();
      await saveMenuData(seeded);
      return seeded;
    } catch {
      return readLocalSeedOrDefault();
    }
  }

  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as MenuData;
    if (!parsed.offers) {
      parsed.offers = DEFAULT_OFFERS;
    }
    return parsed;
  } catch {
    const seeded = { ...DEFAULT_MENU_DATA, offers: DEFAULT_OFFERS };
    await saveMenuData(seeded);
    return seeded;
  }
}

export async function saveMenuData(data: MenuData): Promise<void> {
  if (hasBlobStorage()) {
    await put(BLOB_MENU_PATH, JSON.stringify(data, null, 2), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    return;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function getAdminSecret(): string {
  return process.env.ADMIN_PASSWORD || "cafe1234";
}

export function verifyAdminPassword(password: string): boolean {
  return password === getAdminSecret();
}

export function createSessionToken(): string {
  const secret = getAdminSecret();
  return crypto
    .createHmac("sha256", secret)
    .update("cafe-menu-admin-session")
    .digest("hex");
}

export function isValidSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const expected = createSessionToken();
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

export const ADMIN_COOKIE_NAME = "cafe_admin_session";
