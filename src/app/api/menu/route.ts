import { NextResponse } from "next/server";
import { getMenuData } from "@/lib/storage";

export async function GET() {
  const data = await getMenuData();
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
