/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["192.168.1.42"],
  async headers() {
    if (process.env.NODE_ENV !== "development" || process.env.AAMBU_LOCAL_ONLY !== "1") return [];
    // Allow only the configured map tile origin in addition to local images.
    const tiles = new URL(process.env.NEXT_PUBLIC_AAMBU_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png");
    if (tiles.protocol !== "https:") throw new Error("Map tiles require HTTPS");
    return [{
      source: "/:path*",
      headers: [{
        key: "Content-Security-Policy",
        value: "connect-src 'self' ws://127.0.0.1:3002; img-src 'self' data: blob: " + tiles.origin + "; media-src 'self' blob:; font-src 'self' data:; frame-src 'self' blob:; form-action 'self'",
      }],
    }];
  },
};
export default nextConfig;
