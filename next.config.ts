import type { NextConfig } from "next"

const isDev = process.env.NODE_ENV === "development"

// The browser may only load code, images and fonts from our own site, and nobody can show the shop in a frame.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ")

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // No Next.js button in the corner while developing.
  devIndicators: false,
  // Without these two, the development server writes an AGENTS.md file into the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Every page has one address in each language: /shop in English and /ar/shop in Arabic.
  redirects: async () => [
    { source: "/en", destination: "/", permanent: true },
    { source: "/en/:page+", destination: "/:page+", permanent: true },
  ],
  rewrites: async () => ({
    // All pages are in app/[locale], so an address without a language means English. A dot belongs to a file.
    beforeFiles: [
      { source: "/", destination: "/en" },
      // A piece or a collection is never a file, so a link copied with a full stop still gets our own 404 page.
      { source: "/:section(product|collections)/:slug", destination: "/en/:section/:slug" },
      { source: "/:page((?!(?:en|ar|api)(?:/|$)|_next|_vercel|.*\\.).*)", destination: "/en/:page" },
    ],
  }),
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
    // Search engines never list the dashboard, and no browser or server keeps a copy of its pages.
    ...["/dashboard/:path*", "/:locale(en|ar)/dashboard/:path*", "/api/:path*"].map((source) => ({
      source,
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Cache-Control", value: "private, no-store" },
      ],
    })),
  ],
}

export default nextConfig
