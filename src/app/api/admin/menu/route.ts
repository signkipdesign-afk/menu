import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getMenuData,
  isValidSessionToken,
  saveMenuData,
} from "@/lib/storage";
import type { CafeSettings, Category, MenuItem, OfferSlide } from "@/types/menu";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function PUT(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!isValidSessionToken(token)) {
    return unauthorized();
  }

  try {
    const body = (await request.json()) as {
      settings?: CafeSettings;
      categories?: Category[];
      items?: MenuItem[];
      offers?: OfferSlide[];
    };

    const current = await getMenuData();
    const updated = {
      settings: body.settings ?? current.settings,
      categories: body.categories ?? current.categories,
      items: body.items ?? current.items,
      offers: body.offers ?? current.offers,
    };

    await saveMenuData(updated);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Failed to save menu data" },
      { status: 400 }
    );
  }
}
