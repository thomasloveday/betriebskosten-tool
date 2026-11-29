import type { Metadata } from "next"
import { Inter, Space_Grotesk } from "next/font/google"
import "./globals.css"
import { LangProvider } from "@/lib/i18n/LangProvider"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" })

export const metadata: Metadata = {
  title: "Betriebskosten verstehen",
  description: "Eine Demo, die eine echte, anonymisierte Betriebskostenabrechnung auseinandernimmt und zeigt, was eine andere Duschroutine spart.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${inter.variable} ${display.variable}`}>
      <body className="min-h-screen bg-bk-paper font-sans text-bk-ink antialiased">
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  )
}
