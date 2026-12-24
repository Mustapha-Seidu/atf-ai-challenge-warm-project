import { LoadingSpinner } from "@/components/loading-spinner";

export default function Loading() {
    return (
        <div className="flex min-h-16 items-center justify-center p-4 text-[#246b4d]">
            <LoadingSpinner label="Loading navigation" />
        </div>
    );
}
