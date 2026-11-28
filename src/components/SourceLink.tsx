"use client"

import { ExternalLink } from "lucide-react"
import { getSourceById } from "@/lib/sources-and-assumptions"
import { Tooltip } from "@/components/ui/tooltip"

interface SourceLinkProps {
  sourceId: string
  /** Optional; only used for aria-label. Link text is always "Quelle". */
  label?: string
  className?: string
}

/**
 * Renders a clickable link to the source (opens in new tab).
 * Link text is always "Quelle". If the source has no URL, shows "Quelle" as plain text.
 */
export function SourceLink({ sourceId, label, className = "" }: SourceLinkProps) {
  const source = getSourceById(sourceId)
  if (!source) return null

  const ariaLabel = label ?? source.topicDe
  const hasUrl = source.url != null && source.url !== ""

  const tooltipContent = (
    <span className="block space-y-1.5 text-left min-w-0">
      <span className="block font-medium text-popover-foreground">{source.topicDe}</span>
      <span className="block text-sm text-muted-foreground leading-snug break-words">{source.value}</span>
    </span>
  )

  if (hasUrl) {
    return (
      <Tooltip
        content={tooltipContent}
        className="min-w-[18rem] max-w-2xl px-4 py-3 rounded-lg shadow-lg border border-border/50"
      >
        <a
          href={source.url!}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 ${className}`}
          aria-label={`Quelle: ${ariaLabel} (öffnet in neuem Tab)`}
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>Quelle</span>
        </a>
      </Tooltip>
    )
  }

  return (
    <span className={`text-xs text-muted-foreground ${className}`} title={source.value}>
      Quelle
    </span>
  )
}
