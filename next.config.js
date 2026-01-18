/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/",
        destination: "/betriebskosten",
        permanent: true, // 308 Permanent Redirect
      },
    ]
  },
}

module.exports = nextConfig
