type LoadingSpinnerProps = {
    label?: string;
    size?: "small" | "medium" | "large";
};

const sizes = { small: "size-4", medium: "size-5", large: "size-10" };

export function LoadingSpinner({
    label = "Loading",
    size = "medium",
}: LoadingSpinnerProps) {
    return (
        <span
            role="status"
            className="inline-flex items-center justify-center align-middle"
        >
            <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className={`${sizes[size]} shrink-0 animate-spin motion-reduce:animate-none`}
            >
                <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="opacity-25"
                />
                <path
                    d="M12 3a9 9 0 0 1 9 9"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
            </svg>
            <span className="sr-only">{label}</span>
        </span>
    );
}
