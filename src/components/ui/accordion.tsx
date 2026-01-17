"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface AccordionItemProps {
  value: string
  children: React.ReactNode
}

interface AccordionProps {
  type?: "single" | "multiple"
  defaultValue?: string
  children: React.ReactNode
}

const AccordionContext = React.createContext<{
  openItems: Set<string>
  toggleItem: (value: string) => void
  type: "single" | "multiple"
}>({
  openItems: new Set(),
  toggleItem: () => {},
  type: "single",
})

export function Accordion({
  type = "single",
  defaultValue,
  children,
}: AccordionProps) {
  const [openItems, setOpenItems] = React.useState<Set<string>>(
    defaultValue ? new Set([defaultValue]) : new Set()
  )

  const toggleItem = React.useCallback(
    (value: string) => {
      setOpenItems((prev) => {
        const next = new Set(prev)
        if (type === "single") {
          next.clear()
          if (!prev.has(value)) {
            next.add(value)
          }
        } else {
          if (next.has(value)) {
            next.delete(value)
          } else {
            next.add(value)
          }
        }
        return next
      })
    },
    [type]
  )

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem, type }}>
      <div className="space-y-2">{children}</div>
    </AccordionContext.Provider>
  )
}

export function AccordionItem({ value, children }: AccordionItemProps) {
  const { openItems, toggleItem } = React.useContext(AccordionContext)
  const isOpen = openItems.has(value)

  return (
    <div className="rounded-lg border">
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            ...child.props,
            isOpen,
            onToggle: () => toggleItem(value),
          } as any)
        }
        return child
      })}
    </div>
  )
}

interface AccordionTriggerProps {
  children: React.ReactNode
  isOpen?: boolean
  onToggle?: () => void
}

export function AccordionTrigger({
  children,
  isOpen,
  onToggle,
}: AccordionTriggerProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-accent"
    >
      <div className="font-semibold">{children}</div>
      <ChevronDown
        className={cn(
          "h-5 w-5 text-muted-foreground transition-transform",
          isOpen && "rotate-180"
        )}
      />
    </button>
  )
}

interface AccordionContentProps {
  children: React.ReactNode
  isOpen?: boolean
}

export function AccordionContent({
  children,
  isOpen,
}: AccordionContentProps) {
  if (!isOpen) return null

  return <div className="border-t p-4">{children}</div>
}
