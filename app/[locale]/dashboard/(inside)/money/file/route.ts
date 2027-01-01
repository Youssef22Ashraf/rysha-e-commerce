import type { NextRequest } from "next/server"

import { isLocale } from "@/core/locale"
import { moneyFile } from "@/features/dashboard/money/money-file"

export async function GET(request: NextRequest, { params }: RouteContext<"/[locale]/dashboard/money/file">) {
  const { locale } = await params
  const choices = Object.fromEntries(request.nextUrl.searchParams)
  return await moneyFile(choices, isLocale(locale) ? locale : "en")
}
