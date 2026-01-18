/**
 * Root page redirects to /betriebskosten via next.config.js redirects
 * This is a temporary setup until we build a proper landing page.
 * 
 * Note: The redirect is handled in next.config.js to ensure a 308 permanent redirect.
 * This page component should never render, but exists to prevent Next.js errors.
 */
export default function RootPage() {
  // This should never render - redirect is handled in next.config.js
  // If this renders, there's a configuration issue
  return null
}