"use client";

import { RouteError, type RouteErrorProps } from "@/components/route-error";

export default function ErrorBoundary(props: RouteErrorProps) {
    return <RouteError {...props} />;
}
