/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The engine under src/lib/engine is a generated plain-JS module; skip linting it during builds.
  eslint: { ignoreDuringBuilds: true },
};
export default nextConfig;
