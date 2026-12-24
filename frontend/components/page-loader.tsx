import { LoadingSpinner } from "@/components/loading-spinner";

type PageLoaderProps = { label?: string; fullScreen?: boolean };

export function PageLoader({
    label = "Loading page",
    fullScreen = false,
}: PageLoaderProps) {
    return (
        <div
            className={`flex w-full items-center justify-center p-6 text-[#246b4d] ${fullScreen ? "min-h-screen" : "min-h-[50vh]"}`}
        >
            <LoadingSpinner label={label} size="large" />
        </div>
    );
}
