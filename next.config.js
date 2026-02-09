/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable experimental features for AI SDK streaming
  experimental: {
    // Allows reading files from the filesystem at build time
    // Used to bundle the AGENT.md file
  },
};

module.exports = nextConfig;
