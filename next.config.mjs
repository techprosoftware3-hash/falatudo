/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Disable ESLint during production builds for faster builds
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Disable TypeScript errors during production builds for faster builds
    ignoreBuildErrors: true,
  },
  // Increase timeout for static page generation
  staticPageGenerationTimeout: 120,
};

export default nextConfig;
