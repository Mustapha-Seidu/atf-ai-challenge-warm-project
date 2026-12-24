"use client";

import { useAuth } from "@/context/auth.context";
import { RouteError, type RouteErrorProps } from "@/components/route-error";

type WorkspaceErrorProps = RouteErrorProps & {
    title?: string;
    compact?: boolean;
};

export function WorkspaceError(props: WorkspaceErrorProps) {
    const { restore } = useAuth();

    async function retry() {
        // Refresh client-owned workspace data as well as the route segment.
        await restore();
        await props.retry();
    }

    return <RouteError {...props} retry={retry} />;
}
