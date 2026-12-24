"use client";

import { useState, useEffect, useRef, FormEvent } from "react";
import { useAuth } from "@/context/auth.context";
import { api } from "@/app/lib/api";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Icon } from "@/app/lib/icons";
import { ConfirmationDialog } from "@/components/confirmation-dialog";

type SidebarNavigationProps = {
    onNavigate?: () => void;
    onRequestLogout: () => void;
};

function SidebarNavigation({
    onNavigate,
    onRequestLogout,
}: SidebarNavigationProps) {
    const { user, lists, active, setSelectedId, busy, mutate } = useAuth();
    const [creating, setCreating] = useState(false);
    const [name, setName] = useState("");

    async function create(e: FormEvent) {
        e.preventDefault();
        if (
            await mutate(async () => {
                const result = await api.createList(name);
                setSelectedId(result.data._id);
            })
        ) {
            setName("");
            setCreating(false);
            onNavigate?.();
        }
    }
    if (!user) {
        return null;
    }

    return (
        <div className="flex min-h-full flex-col">
            <a
                className="
                    mb-[30px] ml-[7px] flex h-[35px] items-center gap-2.5 text-[22px] font-[750]
                    tracking-[-1px] text-[#192a21] no-underline
                "
                href="/dashboard"
            >
                <span className="grid size-[29px] shrink-0 place-items-center rounded-[9px] bg-[#246b4d] text-white">
                    <Icon name="check" />
                </span>
                SurgiTech.
            </a>
            <div className="mb-[29px] flex items-center gap-2.5 rounded-[10px] bg-[#f4f7f3] p-2.5 text-left">
                <span className="grid size-[33px] shrink-0 place-items-center rounded-full bg-[#f2dfd1] font-bold text-[#a36549]">
                    {(user?.name || user?.email || "U")[0].toUpperCase()}
                </span>
                <span className="grid flex-1 gap-[3px] [&_b]:text-sm [&_b]:wrap-anywhere">
                    <b>{user?.name || user?.email}</b>
                </span>
            </div>
            <div className="flex items-center justify-between pt-[27px] pr-[5px] pb-2 pl-2.5">
                <span className="text-[11px] font-bold tracking-[1.15px] text-[#68786c]">
                    YOUR LISTS
                </span>
                <span>{lists.length}</span>
            </div>
            <nav className="grid gap-1" aria-label="Your lists">
                {lists.map((list, i) => (
                    <button
                        key={list._id}
                        className={`flex min-h-11 w-full max-w-full items-center gap-2.5 rounded-[7px] px-2.5 text-left text-sm wrap-anywhere ${active?._id === list._id ? "bg-[#edf3ec] font-semibold text-[#263b2d]" : "bg-transparent text-[#526258] hover:bg-[#f5f7f4]"}`}
                        onClick={() => {
                            setSelectedId(list._id);
                            onNavigate?.();
                        }}
                    >
                        <span
                            className={`size-2 shrink-0 rounded-full ${["bg-[#77ae91]", "bg-[#d1a87e]", "bg-[#9d9bc5]", "bg-[#d88f8b]"][i % 4]}`}
                        />
                        <span className="min-w-0 flex-1 wrap-anywhere">
                            {list.name}
                        </span>
                        <span
                            className="ml-auto text-xs text-[#596b5d]"
                            aria-label={`${list.items.filter((t) => !t.done).length} open tasks`}
                        >
                            {list.items.filter((t) => !t.done).length}
                        </span>
                    </button>
                ))}
            </nav>
            {creating ? (
                <form
                    className="
                        flex flex-wrap gap-2.5 py-4 [&_label]:grid [&_label]:w-full [&_label]:gap-1.5
                        [&_input]:min-w-0 [&_input]:w-full [&_input]:rounded-lg [&_input]:border
                        [&_input]:border-[#d9e2da] [&_input]:p-2.5
                    "
                    onSubmit={create}
                >
                    <label>
                        List name
                        <input
                            autoFocus
                            required
                            maxLength={100}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </label>
                    <button
                        className="bg-green-500 text-white rounded py-1 px-2"
                        disabled={busy}
                        aria-busy={busy}
                    >
                        {busy ? (
                            <LoadingSpinner label="Saving changes" />
                        ) : (
                            "Create list"
                        )}
                    </button>
                    <button
                        className="bg-red-400 text-white rounded py-1 px-2"
                        type="button"
                        onClick={() => setCreating(false)}
                    >
                        Cancel
                    </button>
                </form>
            ) : (
                <button
                    className="mt-[5px] flex h-[37px] w-full items-center gap-[11px] rounded-[7px] bg-transparent px-2.5 text-left text-sm font-semibold text-[#526258] hover:text-[#246b4d]"
                    onClick={() => setCreating(true)}
                >
                    <Icon name="plus" />
                    Add a list
                </button>
            )}
            <div className="mt-auto flex pt-5">
                <button
                    className="flex h-[42px] w-full items-center gap-[11px] border-t border-[#e0e6e0] bg-red-300 px-2.5 pt-2 text-left text-sm text-white rounded"
                    disabled={busy}
                    onClick={onRequestLogout}
                >
                    <Icon name="logout" />
                    Sign out
                </button>
            </div>
        </div>
    );
}

export default function Asidebar() {
    const { user, busy, logout } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [confirmingLogout, setConfirmingLogout] = useState(false);
    const drawerRef = useRef<HTMLDialogElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 701px)");
        const closeOnDesktop = () => {
            if (desktop.matches) setMobileOpen(false);
        };
        desktop.addEventListener("change", closeOnDesktop);
        return () => desktop.removeEventListener("change", closeOnDesktop);
    }, []);

    useEffect(() => {
        const drawer = drawerRef.current;
        if (!mobileOpen || !drawer || !user) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        drawer.showModal();
        closeRef.current?.focus();

        return () => {
            drawer.close();
            document.body.style.overflow = previousOverflow;
        };
    }, [mobileOpen, user]);

    function requestLogout() {
        setMobileOpen(false);
        setConfirmingLogout(true);
    }

    if (!user) return null;

    return (
        <>
            <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#dce5dc] bg-white px-4 py-3 min-[701px]:hidden">
                <a
                    href="/dashboard"
                    className="flex items-center gap-2.5 text-xl font-bold tracking-tight"
                >
                    <span className="grid size-8 place-items-center rounded-lg bg-[#246b4d] text-white">
                        <Icon name="check" />
                    </span>
                    SurgiTech.
                </a>
                <button
                    type="button"
                    aria-label="Open navigation menu"
                    aria-expanded={mobileOpen}
                    aria-controls="mobile-sidebar"
                    aria-haspopup="dialog"
                    onClick={() => setMobileOpen(true)}
                    className="grid size-11 place-items-center rounded-lg text-[#246b4d] hover:bg-[#edf3ec]"
                >
                    <Icon name="menu" size={24} />
                </button>
            </div>

            <aside className="fixed inset-y-0 left-0 z-10 hidden w-[220px] overflow-y-auto border-r border-[#dce5dc] bg-white px-[17px] pt-7 pb-[18px] min-[701px]:block min-[901px]:w-[250px]">
                <SidebarNavigation onRequestLogout={requestLogout} />
            </aside>

            <dialog
                id="mobile-sidebar"
                ref={drawerRef}
                aria-label="Workspace navigation"
                onCancel={(event) => {
                    event.preventDefault();
                    setMobileOpen(false);
                }}
                onClick={(event) => {
                    if (event.target === event.currentTarget)
                        setMobileOpen(false);
                }}
                className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(85vw,320px)] max-w-none overflow-y-auto border-0 bg-white p-0 text-[#192a21] shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm"
            >
                {mobileOpen && (
                    <div className="flex min-h-full flex-col p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h2 className="font-semibold text-[#33483a]">
                                Your workspace
                            </h2>
                            <button
                                ref={closeRef}
                                type="button"
                                aria-label="Close navigation menu"
                                onClick={() => setMobileOpen(false)}
                                className="grid size-11 place-items-center rounded-lg text-[#526258] hover:bg-[#edf3ec]"
                            >
                                <Icon name="close" size={24} />
                            </button>
                        </div>
                        <div className="flex-1">
                            <SidebarNavigation
                                onNavigate={() => setMobileOpen(false)}
                                onRequestLogout={requestLogout}
                            />
                        </div>
                    </div>
                )}
            </dialog>

            <ConfirmationDialog
                title="Sign out?"
                description="Your lists are saved. You can sign in again whenever you’re ready."
                confirmLabel="Sign out"
                busyLabel="Signing out…"
                icon={<Icon name="logout" size={22} />}
                open={confirmingLogout}
                busy={busy}
                onCancel={() => setConfirmingLogout(false)}
                onConfirm={async () => {
                    await logout();
                    setConfirmingLogout(false);
                }}
            />
        </>
    );
}
