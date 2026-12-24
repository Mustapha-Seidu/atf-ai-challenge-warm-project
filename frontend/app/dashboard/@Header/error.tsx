"use client";

import { type RouteErrorProps } from "@/components/route-error";

import { WorkspaceError } from "@/components/workspace-error";

export default function ErrorBoundary(props: RouteErrorProps) {
    return (
        <WorkspaceError {...props} title="The header could not load." compact />
    );
}
