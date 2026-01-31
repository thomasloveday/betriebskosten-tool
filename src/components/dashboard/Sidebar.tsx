"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/betriebskosten/bill", label: "Abrechnung" },
  { href: "/betriebskosten/calculator", label: "Rechner" },
  { href: "/betriebskosten", label: "Start" },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside
      className="hidden w-52 shrink-0 flex-col border-r border-neutral-200 bg-white/80 lg:flex"
      aria-label="Navigation"
    >
      <div className="p-4">
        <Link
          href="/betriebskosten"
          className="text-sm font-semibold text-neutral-700 hover:text-neutral-900"
        >
          Betriebskosten
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3 pb-4">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/betriebskosten"
              ? pathname === "/betriebskosten"
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150 ease-out",
                isActive
                  ? "bg-neutral-100 text-neutral-900 ring-1 ring-neutral-200/80"
                  : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-800"
              )}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
