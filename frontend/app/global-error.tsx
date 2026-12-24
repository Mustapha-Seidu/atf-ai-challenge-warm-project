"use client";

import "./globals.css";
import { RouteError, type RouteErrorProps } from "@/components/route-error";

export default function GlobalError(props: RouteErrorProps) {
    return (
        <html lang="en">
            <body className="m-0 min-h-screen bg-[#f7f9f6] text-[#192a21] [font-family:Arial,Helvetica,sans-serif]">
                <title>SurgiTech — Something went wrong</title>
                <main className="grid min-h-screen place-items-center">
                    <RouteError {...props} />
                </main>
            </body>
        </html>
    );
}
