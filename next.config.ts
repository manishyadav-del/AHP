import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Treat JSDOM-heavy packages as server-only to avoid Edge bundling errors
  serverExternalPackages: ["isomorphic-dompurify", "jsdom", "prisma", "@prisma/client"],
  transpilePackages: ['@blocknote/core', '@blocknote/react', '@blocknote/mantine'],
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },

  // ── Turbopack aliases (used when running `next dev --turbopack`) ──────────
  // Turbopack does NOT use the webpack() function below for aliases.
  // We mirror the same aliases here so Turbopack resolves them correctly.
  turbopack: {
    resolveAlias: {
      '@global/global-backend-next': './src/lib/global-backend-next.tsx',
      '@global/backend-sdk': './src/lib/backend-sdk-shim.ts',
      '@yourcompany/global-backend-next': './src/lib/global-backend-next.tsx',
      '@yourcompany/backend-sdk': './src/lib/backend-sdk-shim.ts',
      // Explicitly map styles path to folder to bypass the index.cjs alias below
      '@mantine/core/styles': './node_modules/@mantine/core/styles',
      '@mantine/core': './node_modules/@mantine/core/cjs/index.cjs',
      '@mantine/hooks': './node_modules/@mantine/hooks/cjs/index.cjs',
    },
  },

  // ── Webpack config (used for `next build` and `next dev` without --turbopack) ──
  webpack: (config, { isServer }) => {
    // Resolve SDK packages to local shims (backend is embedded in this app)
    config.resolve.alias = {
      ...config.resolve.alias,
      '@global/global-backend-next': path.resolve('./src/lib/global-backend-next.tsx'),
      '@global/backend-sdk': path.resolve('./src/lib/backend-sdk-shim.ts'),
      '@yourcompany/global-backend-next': path.resolve('./src/lib/global-backend-next.tsx'),
      '@yourcompany/backend-sdk': path.resolve('./src/lib/backend-sdk-shim.ts'),
      // Trailing $ ensures Webpack only aliases the exact module and leaves subpath imports (like css) alone
      '@mantine/core$': path.resolve('./node_modules/@mantine/core/cjs/index.cjs'),
      '@mantine/hooks$': path.resolve('./node_modules/@mantine/hooks/cjs/index.cjs'),
    };

    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        net: false,
        tls: false,
        child_process: false,
        crypto: false,
      };
    }
    if (isServer) {
      config.externals = config.externals || [];
      config.externals.push("jsdom", "isomorphic-dompurify");
    }
    return config;
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ahealthplace.com", port: "", pathname: "/**" },
      { protocol: "https", hostname: "earthbyhumans.s3-eu-central-2.ionoscloud.com", port: "", pathname: "/**" },
      { protocol: "https", hostname: "res.cloudinary.com", port: "", pathname: "/**" },
      { protocol: "https", hostname: "images.unsplash.com", port: "", pathname: "/**" },
    ],
  },

  // Allow the frontend to be embedded in the Global Backend dashboard iframe
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' http://localhost:3000 http://localhost:3001 http://127.0.0.1:3000 http://127.0.0.1:3001 http://192.168.29.134:3000 http://67.217.244.165 http://67.217.244.165:3001 https://67.217.244.165 https://tasting-panther-detonator.ngrok-free.dev",
          },
          {
            key: 'X-Frame-Options',
            value: 'ALLOWALL',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
