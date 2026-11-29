/** Right arrow used on the forward buttons. */
export function Arrow() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  )
}

/** Shared look of the dark forward buttons and links. */
export const primaryButton =
  "inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-bk-ink px-6 text-[17px] font-semibold text-white no-underline hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bk-ink"
