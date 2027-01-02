/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: ".next-build",
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins: ["192.168.0.200"],
  async headers() {
    return [
      {
        // The service worker must never be cached by the browser, so updates reach students quickly.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
