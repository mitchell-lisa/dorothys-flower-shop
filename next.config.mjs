/** @type {import('next').NextConfig} */
const longCache = [
  { key: "Cache-Control", value: "public, max-age=31536000, stale-while-revalidate=86400" },
];

const cached = [
  "/video/:path*",
  "/product/:path*",
  "/garden/:path*",
  "/archive/:path*",
  "/logo/:path*",
  "/favicon.ico",
  "/icon-32.png",
  "/apple-touch-icon.png",
].map((source) => ({ source, headers: longCache }));

const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "vl5nrumgart783fg.public.blob.vercel-storage.com",
        pathname: "/archive/**",
      },
    ],
  },
  async headers() {
    return cached;
  },
};

export default nextConfig;
