import { NextRequest } from "next/server";

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: NextRequest, context: RouteContext) {
    const { path } = await context.params;
    const base = process.env.BACKEND_URL || "http://localhost:8000";
    const target = new URL(
        `${base.replace(/\/$/, "")}/${path.map(encodeURIComponent).join("/")}`,
    );
    target.search = request.nextUrl.search;

    const headers = new Headers();
    for (const name of ["content-type", "accept", "cookie", "origin"]) {
        const value = request.headers.get(name);
        if (value) headers.set(name, value);
    }

    try {
        // Stream uploads to Express, which enforces its request-size limit.
        const options: RequestInit & { duplex: "half" } = {
            method: request.method,
            headers,
            body: ["GET", "HEAD"].includes(request.method)
                ? undefined
                : request.body,
            duplex: "half",
            cache: "no-store",
            redirect: "manual",
            signal: AbortSignal.timeout(15000),
        };
        const upstream = await fetch(target, options);
        const responseHeaders = new Headers({ "Cache-Control": "no-store" });
        const contentType = upstream.headers.get("content-type");
        if (contentType) responseHeaders.set("content-type", contentType);
        for (const cookie of upstream.headers.getSetCookie()) {
            responseHeaders.append("set-cookie", cookie);
        }
        return new Response(upstream.body, {
            status: upstream.status,
            headers: responseHeaders,
        });
    } catch (err: unknown) {
        console.error(
            "Backend proxy request failed:",
            err instanceof Error ? err.message : "Unknown error",
        );
        return Response.json(
            {
                message:
                    "The backend is temporarily unavailable. Please try again.",
            },
            { status: 503 },
        );
    }
}

export {
    proxy as GET,
    proxy as HEAD,
    proxy as POST,
    proxy as PATCH,
    proxy as DELETE,
    proxy as PUT,
    proxy as OPTIONS,
};
