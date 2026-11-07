/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  serverExternalPackages: ["@rdkit/rdkit"],
  experimental: {
    serverComponentsExternalPackages: ["@rdkit/rdkit"],
  },
};

export default nextConfig;

