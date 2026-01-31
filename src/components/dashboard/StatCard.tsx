"use client"

import { PanelCard, PanelCardContent } from "./PanelCard"
import { cn } from "@/lib/utils"

interface StatCardProps {
  label: string
  value: string
  description?: string
  /** Optional monochrome icon (e.g. Lucide) */
  icon?: React.ReactNode
  className?: string
}

export function StatCard({ label, value, description, icon, className }: StatCardProps) {
  return (
    <PanelCard className={cn("transition-shadow duration-150 ease-out hover:shadow-md", className)}>
      <PanelCardContent className="p-5">
        <div className="flex flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">
              {label}
            </span>
            {icon && (
              <span className="text-neutral-400 [&_svg]:size-4" aria-hidden>
                {icon}
              </span>
            )}
          </div>
          <p className="text-2xl font-bold tabular-nums text-neutral-900">{value}</p>
          {description && (
            <p className="text-xs text-neutral-500">{description}</p>
          )}
        </div>
      </PanelCardContent>
    </PanelCard>
  )
}
