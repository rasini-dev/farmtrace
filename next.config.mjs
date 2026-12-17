/** @type {import("next").NextConfig} */

const apiTarget =
  process.env.API_PROXY_TARGET ||
  "https://farmtrace-backend-production-c1a07865.up.railway.app/api";

export default {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return [
      {
        source: "/api-proxy/:path*",
        destination: `${apiTarget}/:path*`,
      },
    ];
  },
  webpack: (config, { dev }) => {
    if (dev) config.cache = false;
    return config;
  },
};