/** @type {import("next").NextConfig} */
export default {
  
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  async rewrites() {
    return [{ source: "/api-proxy/:path*", destination: "https://farmtrace-backend-production-c1a07865.up.railway.app/api/:path*" }];
  },
  webpack: (config, { dev }) => { if (dev) config.cache = false; return config; },
};