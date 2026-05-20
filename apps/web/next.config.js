/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@garageiq/ui", "@garageiq/types"],
  reactStrictMode: true,
};

module.exports = nextConfig;
