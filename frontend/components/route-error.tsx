"use client";

import { useEffect, useTransition } from "react";
import { LoadingSpinner } from "@/components/loading-spinner";

export type RouteErrorProps = { error: unknown; retry: () => void };

type ErrorPanelProps = RouteErrorProps & { title?: string; compact?: boolean };

function returnHome() {
    // Reset the document so recovery also works when root providers/router failed.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
}

export function RouteError({
    error,
    retry,
    title = "Something went wrong.",
    compact = false,
}: ErrorPanelProps) {
    const [pending, startTransition] = useTransition();
    const digest =
        error instanceof Error &&
        "digest" in error &&
        typeof error.digest === "string"
            ? error.digest
            : undefined;

    useEffect(() => {
        // Keep exception contents out of the UI and avoid logging user data.
        console.error("UI rendering failed", {
            name: error instanceof Error ? error.name : "UnknownError",
            digest,
        });
    }, [error, digest]);

    return (
        <section
            role="alert"
            className={`mx-auto flex w-full max-w-lg flex-col items-center justify-center gap-4 p-6 text-center text-[#192a21] ${compact ? "min-h-36" : "min-h-[50vh]"}`}
        >
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="text-sm leading-6 text-[#657368]">
                Please try again. Your saved lists stay in your account.
            </p>
            {digest && (
                <p className="text-xs wrap-anywhere text-[#657368]">
                    Reference: {digest}
                </p>
            )}
            <div className="flex flex-wrap justify-center gap-3">
                <button
                    type="button"
                    disabled={pending}
                    aria-busy={pending}
                    onClick={() => startTransition(() => retry())}
                    className="inline-flex min-h-11 min-w-28 items-center justify-center rounded-lg bg-[#286e4b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#205c40] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#43875c] disabled:opacity-60"
                >
                    {pending ? (
                        <LoadingSpinner label="Trying again" />
                    ) : (
                        "Try again"
                    )}
                </button>
                <button
                    type="button"
                    onClick={returnHome}
                    className="inline-flex min-h-11 items-center rounded-lg border border-[#dce5dc] px-4 py-2 text-sm font-semibold hover:bg-[#edf3ec] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#43875c]"
                >
                    Back to home
                </button>
            </div>
        </section>
    );
}
