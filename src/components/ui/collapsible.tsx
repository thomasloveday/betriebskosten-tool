"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface CollapsibleProps {
  children: React.ReactNode
  title: string
  description?: string
  defaultOpen?: boolean
  /** Use rounded-2xl, neutral border, 150–200ms transitions and hover:bg-neutral-50/80 */
  appearance?: "default" | "dashboard"
}

export function Collapsible({
  children,
  title,
  description,
  defaultOpen = false,
  appearance = "default",
}: CollapsibleProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen)

  const isDashboard = appearance === "dashboard"

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex w-full items-center justify-between p-4 text-left transition-colors duration-150 ease-out",
          isDashboard
            ? "rounded-2xl border border-neutral-200 bg-card hover:bg-neutral-50/80"
            : "rounded-lg border bg-card transition-colors hover:bg-accent"
        )}
      >
        <div className="space-y-0.5">
          <div className="text-base font-semibold">{title}</div>
          {description && (
            <div className="text-sm text-muted-foreground">{description}</div>
          )}
        </div>
        <ChevronDown
          className={cn(
            "h-5 w-5 shrink-0 transition-transform duration-200 ease-out",
            isDashboard ? "text-neutral-400" : "text-muted-foreground",
            isOpen && "rotate-180"
          )}
        />
      </button>
      {isOpen && (
        <div
          className={cn(
            "mt-2 border bg-card p-4 transition-all duration-200 ease-out",
            isDashboard ? "rounded-2xl border-neutral-200" : "rounded-lg"
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}
