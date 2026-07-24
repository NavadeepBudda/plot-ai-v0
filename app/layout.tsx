import type React from "react"
import type { Metadata } from "next"
import { Inter, Newsreader } from "next/font/google"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

const newsreader = Newsreader({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-newsreader",
})

const metadataBase = process.env.NEXT_PUBLIC_SITE_URL
  ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
  : process.env.VERCEL_URL
    ? new URL(`https://${process.env.VERCEL_URL}`)
    : new URL("http://localhost:3000")

export const metadata: Metadata = {
  metadataBase,
  title: "PlotAI | Know When to Water",
  description:
    "Build a clear seven-day watering plan for a garden, lawn, or farm field using local weather, plants, soil, and area.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "PlotAI | Know When to Water",
    description:
      "Build a clear seven-day watering plan for a garden, lawn, or farm field.",
    type: "website",
    images: [
      {
        url: "/plotai-social-preview.png",
        width: 1200,
        height: 630,
        alt: "An irrigated field at sunrise",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PlotAI | Know When to Water",
    description:
      "Build a clear seven-day watering plan for a garden, lawn, or farm field.",
    images: ["/plotai-social-preview.png"],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable} antialiased`} suppressHydrationWarning>
      <body className="font-sans">{children}</body>
    </html>
  )
}
