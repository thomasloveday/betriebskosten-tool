"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface TooltipProps {
  children: React.ReactNode
  content: React.ReactNode
  className?: string
}

export function Tooltip({ children, content, className }: TooltipProps) {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      {children}
      {isOpen && (
        <span
          className={cn(
            "block absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 rounded-md bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md",
            !className?.includes("max-w") && "max-w-md",
            className
          )}
        >
          {content}
          <span className="absolute left-1/2 top-full block -translate-x-1/2 -mt-1 border-4 border-transparent border-t-popover" />
        </span>
      )}
    </span>
  )
}
