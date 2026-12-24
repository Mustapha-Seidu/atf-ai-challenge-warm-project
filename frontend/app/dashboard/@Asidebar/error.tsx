"use client";

import { type RouteErrorProps } from "@/components/route-error";

import { WorkspaceError } from "@/components/workspace-error";

export default function ErrorBoundary(props: RouteErrorProps) {
    return (
        <div className="min-[701px]:fixed min-[701px]:inset-y-0 min-[701px]:left-0 min-[701px]:w-[220px] min-[901px]:w-[250px] bg-white">
            <WorkspaceError
                {...props}
                title="Navigation could not load."
                compact
            />
        </div>
    );
}
