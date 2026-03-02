import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Explicitly load the .env from the root of the monorepo
try {
  process.loadEnvFile(path.join(__dirname, "../../.env"));
} catch (e) {}

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@repo/types"],
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
};
export default nextConfig;


