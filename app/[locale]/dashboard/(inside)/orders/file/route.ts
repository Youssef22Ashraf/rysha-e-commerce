import type { NextRequest } from "next/server"

import { isLocale } from "@/core/locale"
import { ordersFile } from "@/features/dashboard/orders/orders-file"

export async function GET(request: NextRequest, { params }: RouteContext<"/[locale]/dashboard/orders/file">) {
  const { locale } = await params
  const choices = Object.fromEntries(request.nextUrl.searchParams)
  return await ordersFile(choices, isLocale(locale) ? locale : "en")
}
