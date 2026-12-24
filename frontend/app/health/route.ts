import { connection } from "next/server";

export async function GET() {
    await connection();
    try {
        const base = process.env.BACKEND_URL || "http://localhost:8000";
        const response = await fetch(`${base.replace(/\/$/, "")}/ready-check`, {
            cache: "no-store",
            signal: AbortSignal.timeout(5000),
        });
        const backend = await response.json();
        if (!response.ok || !backend.ready)
            throw new Error("Backend unavailable");
        return Response.json(
            {
                ok: true,
                version: process.env.APP_VERSION || "development",
                backendVersion: backend.version,
            },
            { headers: { "Cache-Control": "no-store" } },
        );
    } catch {
        return Response.json(
            { ok: false },
            { status: 503, headers: { "Cache-Control": "no-store" } },
        );
    }
}
