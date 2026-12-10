/** @type {import("next").NextConfig} */
export default {
  async rewrites() {
    return [{ source: "/api-proxy/:path*", destination: "http://127.0.0.1:8000/api/:path*" }];
  },
  webpack: (config, { dev }) => { if (dev) config.cache = false; return config; },
};