"use client";

import { LoadingSpinner } from "@/components/loading-spinner";
import { useEffect, useId, useRef, type ReactNode } from "react";

type ConfirmationDialogProps = {
    title: string;
    description: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    busyLabel?: string;
    icon?: ReactNode;
    variant?: "default" | "danger";
    open: boolean;
    busy?: boolean;
    onCancel: () => void;
    onConfirm: () => void | Promise<void>;
};

export function ConfirmationDialog({
    title,
    description,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    busyLabel = "Please wait…",
    icon,
    variant = "default",
    open,
    busy = false,
    onCancel,
    onConfirm,
}: ConfirmationDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);
    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!open || !dialog) return;

        dialog.showModal();
        cancelRef.current?.focus();

        return () => dialog.close();
    }, [open]);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-busy={busy}
            onCancel={(event) => {
                event.preventDefault();
                if (!busy) onCancel();
            }}
            className="
                fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl
                border border-[#dce5dc] bg-white p-6 text-[#192a21] shadow-xl
                backdrop:bg-black/40 backdrop:backdrop-blur-sm
            "
        >
            <div className="flex gap-4 items-center">
                {icon && (
                    <span
                        className={`grid size-11 place-items-center rounded-full ${
                            variant === "danger"
                                ? "bg-[#fff0ee] text-[#a53e3e]"
                                : "bg-[#e4f1e8] text-[#246b4d]"
                        }`}
                    >
                        {icon}
                    </span>
                )}
                <h2 id={titleId} className="text-xl font-semibold">
                    {title}
                </h2>
            </div>
            <p
                id={descriptionId}
                className="mt-2 text-sm leading-6 text-[#657368]"
            >
                {description}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                    ref={cancelRef}
                    type="button"
                    disabled={busy}
                    onClick={onCancel}
                    className="rounded-lg border border-[#dce5dc] px-4 py-2 text-sm font-semibold hover:bg-[#f4f7f3]"
                >
                    {cancelLabel}
                </button>
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onConfirm()}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                        variant === "danger"
                            ? "bg-[#a53e3e] hover:bg-[#873232]"
                            : "bg-[#286e4b] hover:bg-[#205c40]"
                    }`}
                >
                    {busy ? <LoadingSpinner label={busyLabel} /> : confirmLabel}
                </button>
            </div>
        </dialog>
    );
}
