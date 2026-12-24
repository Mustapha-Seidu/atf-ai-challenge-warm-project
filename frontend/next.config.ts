import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    experimental: {
        agentFeedback: true,
    },
    cacheComponents: true,
    partialPrefetching: true,
    async rewrites() {
        const backendUrl = (
            process.env.BACKEND_URL ?? "http://localhost:8000"
        ).replace(/\/$/, "");
        return [
            { source: "/backend/:path*", destination: `${backendUrl}/:path*` },
        ];
    },
};

export default nextConfig;
