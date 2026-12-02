import type { NextConfig } from "next";

// cacheComponents sengaja tidak dipakai: halaman dashboard membaca cookie sesi demo dan data radar live,
// jadi model rendering dinamis biasa lebih sederhana untuk demo ini.
const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: { root: process.cwd() },
};

export default nextConfig;
