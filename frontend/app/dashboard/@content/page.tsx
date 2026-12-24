"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth.context";
import { api } from "@/app/lib/api";
import { Icon } from "@/app/lib/icons";
import { PageLoader } from "@/components/page-loader";
import { LoadingSpinner } from "@/components/loading-spinner";
import { ConfirmationDialog } from "@/components/confirmation-dialog";

export default function Content() {
    const { user, loading, restore, active, search, busy, error, mutate } =
        useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user && !error) {
            router.replace("/auth/login");
        }
    }, [user, loading, error, router]);
    const [filter, setFilter] = useState<"All" | "Open" | "Done">("All");
    const [draft, setDraft] = useState("");
    const [editing, setEditing] = useState<string | null>(null);
    const [text, setText] = useState("");
    const [renaming, setRenaming] = useState<string | null>(null);
    const [name, setName] = useState("");
    const [listToDelete, setListToDelete] = useState<{
        id: string;
        name: string;
    } | null>(null);

    async function add(e: FormEvent) {
        e.preventDefault();
        if (active && (await mutate(() => api.addItem(active._id, draft))))
            setDraft("");
    }

    async function save(e: FormEvent, id: string) {
        e.preventDefault();
        if (
            active &&
            (await mutate(() =>
                api.updateItem(active._id, id, { content: text }),
            ))
        )
            setEditing(null);
    }
    const items = active?.items || [];
    const open = items.filter((i) => !i.done).length;
    const visible = items.filter(
        (i) =>
            (filter === "All" || (filter === "Open" ? !i.done : i.done)) &&
            i.content.toLowerCase().includes(search.toLowerCase()),
    );
    if (loading) {
        return <PageLoader label="Loading your workspace" />;
    }

    if (!user) {
        return error ? (
            <div role="alert">
                <p>{error}</p>
                <button onClick={() => void restore()}>Try again</button>
            </div>
        ) : (
            <PageLoader label="Opening sign in" />
        );
    }

    return (
        <div>
            {error && (
                <p
                    className="m-0 rounded-[5px] border border-[#f0d2cd] bg-[#fff0ee] px-2.5 py-[9px] text-[13px] text-[#a53e3e]"
                    role="alert"
                >
                    {error}
                </p>
            )}
            {active ? (
                <>
                    <div className="relative mt-[13px] flex flex-wrap items-start justify-between gap-3 min-[701px]:flex-nowrap">
                        <div>
                            <div className=" flex min-w-0 items-center gap-[11px] [&_h1]:m-0 [&_h1]:text-[28px] [&_h1]:font-medium [&_h1]:tracking-[-1.4px] [&_h1]:text-[#1e3326] [&_h1]:wrap-anywhere [&_h1]:[font-family:Georgia,serif] min-[701px]:[&_h1]:text-[39px]">
                                <h1>{active.name}</h1>
                                <button
                                    className="grid place-items-center rounded-md bg-transparent p-1.5 text-[#88938c] hover:bg-[#f1f5f1] hover:text-[#246b4d]"
                                    aria-label="Rename list"
                                    onClick={() => {
                                        setRenaming(active._id);
                                        setName(active.name);
                                    }}
                                >
                                    <Icon name="edit" />
                                </button>
                            </div>
                            <p className="mt-[7px] text-[13px] text-[#586a5d]">
                                Start your day with a plan.
                            </p>
                        </div>
                        <button
                            className="rounded-md px-3 py-2 text-sm text-[#a53e3e] hover:bg-[#fff0ee]"
                            disabled={busy}
                            onClick={() =>
                                setListToDelete({
                                    id: active._id,
                                    name: active.name,
                                })
                            }
                        >
                            Delete list
                        </button>
                    </div>
                    {renaming === active._id && (
                        <form
                            className="flex flex-wrap gap-2.5 py-4 [&_label]:grid [&_label]:w-full [&_label]:gap-1.5 [&_input]:min-w-0 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-[#d9e2da] [&_input]:p-2.5 [&_button]:rounded [&_button]:px-3 [&_button]:py-1.5"
                            onSubmit={async (e) => {
                                e.preventDefault();
                                if (
                                    await mutate(() =>
                                        api.renameList(active._id, name),
                                    )
                                )
                                    setRenaming(null);
                            }}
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
                                className="bg-green-500 rounded py-1 px-2 text-white"
                                disabled={busy}
                            >
                                {busy ? (
                                    <LoadingSpinner label="Saving changes" />
                                ) : (
                                    "Save name"
                                )}
                            </button>
                            <button
                                className="bg-red-400 rounded py-1 px-2 text-white"
                                type="button"
                                onClick={() => setRenaming(null)}
                            >
                                Cancel
                            </button>
                        </form>
                    )}
                    <div className="mt-[27px] mb-[22px] flex flex-wrap items-center gap-3 max-[650px]:mt-[22px] max-[650px]:mb-[17px] max-[650px]:gap-[7px]">
                        <div className=" flex min-w-[125px] items-center gap-[9px] rounded-[7px] border border-[#dce5dc] bg-white px-3 py-2.5 max-[650px]:min-w-0 max-[650px]:flex-1 max-[650px]:p-2 [&_div]:grid [&_div]:gap-0.5 [&_strong]:text-lg [&_div_span]:text-xs [&_div_span]:text-[#657368] max-[650px]:[&_div_span]:text-[11px]">
                            <span className="grid size-[27px] shrink-0 place-items-center rounded-[7px] bg-[#e4f1e7] text-[#286947]">
                                <Icon name="list" />
                            </span>
                            <div>
                                <strong>{open}</strong>
                                <span>Open tasks</span>
                            </div>
                        </div>
                        <div className="flex min-w-[125px] items-center gap-[9px] rounded-[7px] border border-[#dce5dc] bg-white px-3 py-2.5 max-[650px]:min-w-0 max-[650px]:flex-1 max-[650px]:p-2 [&_div]:grid [&_div]:gap-0.5 [&_strong]:text-lg [&_div_span]:text-xs [&_div_span]:text-[#657368] max-[650px]:[&_div_span]:text-[11px]">
                            <span className="grid size-[27px] shrink-0 place-items-center rounded-[7px] bg-[#ecebf6] text-[#625d94]">
                                <Icon name="check" />
                            </span>
                            <div>
                                <strong>{items.length - open}</strong>
                                <span>Completed</span>
                            </div>
                        </div>
                    </div>
                    <section className=" rounded-[9px] border border-[#d7e1d7] bg-white px-[22px] pt-[21px] shadow-[0_5px_16px_#263b2d0b] max-[650px]:px-[13px] max-[650px]:pt-4 ">
                        <div className="flex flex-wrap items-center justify-between gap-3 [&_h2]:m-0 [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2 [&_h2]:text-base max-[650px]:[&_h2]:text-[15px] ">
                            <h2>
                                Your tasks{" "}
                                <span className="rounded-[9px] bg-[#e9efe8] px-1.5 py-[3px] text-xs text-[#59695c]">
                                    {items.length}
                                </span>
                            </h2>
                            <div
                                className="flex gap-0.5 rounded-md bg-[#edf1ec] p-[3px] [&_button]:rounded [&_button]:px-2.5 [&_button]:py-1.5 [&_button]:text-sm max-[650px]:[&_button]:px-2 max-[650px]:[&_button]:text-xs"
                                aria-label="Filter tasks"
                            >
                                {(["All", "Open", "Done"] as const).map((f) => (
                                    <button
                                        key={f}
                                        aria-pressed={filter === f}
                                        className={
                                            filter === f
                                                ? "bg-white font-bold text-[#205f40] shadow-[0_1px_3px_#26352f20]"
                                                : "bg-transparent text-[#667368]"
                                        }
                                        onClick={() => setFilter(f)}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <form
                            className="mt-[19px] mb-2 flex min-h-[47px] flex-wrap items-center gap-2.5 rounded-md border border-[#cbdacb] bg-white px-[9px] py-1.5 [&_input]:min-w-[120px] [&_input]:flex-1 [&_input]:border-0 [&_input]:text-sm [&_input]:text-[#192a21] [&_input]:placeholder:text-[#6a786d] max-[650px]:[&_input]:text-[13px] [&_button]:rounded [&_button]:bg-[#286e4b] [&_button]:px-[11px] [&_button]:py-[7px] [&_button]:text-xs [&_button]:font-semibold [&_button]:text-white"
                            onSubmit={add}
                        >
                            <Icon name="plus" />
                            <input
                                required
                                maxLength={1000}
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                aria-label="New task"
                                placeholder="What needs to get done?"
                            />
                            <button disabled={busy}>
                                {busy ? (
                                    <LoadingSpinner label="Saving task" />
                                ) : (
                                    "Add task"
                                )}
                            </button>
                        </form>
                        <div className="min-h-10">
                            {visible.map((item) => (
                                <div
                                    key={item._id}
                                    className="flex min-h-[51px] items-center gap-[11px] border-b border-[#e6ece6] py-2 max-[650px]:gap-2"
                                >
                                    <input
                                        type="checkbox"
                                        className="size-[17px] shrink-0 appearance-auto accent-[#39764e]"
                                        checked={item.done}
                                        disabled={busy}
                                        aria-label={`Mark ${item.content} as ${item.done ? "open" : "done"}`}
                                        onChange={() =>
                                            void mutate(() =>
                                                api.updateItem(
                                                    active._id,
                                                    item._id,
                                                    { done: !item.done },
                                                ),
                                            )
                                        }
                                    />
                                    {editing === item._id ? (
                                        <form
                                            className="
                                                flex min-w-0 flex-1 flex-wrap gap-2 [&_button]:rounded [&_button]:px-2 [&_button]:py-1
                                                [&_button]:text-sm [&_button]:text-[#246b4d] [&_button]:hover:bg-[#e4f1e8]
                                            "
                                            onSubmit={(e) =>
                                                void save(e, item._id)
                                            }
                                        >
                                            <input
                                                className="min-w-0 flex-1 border-0 border-b border-[#b7cbbb] py-[5px] text-[11px] text-[#192a21]"
                                                aria-label="Task text"
                                                autoFocus
                                                required
                                                maxLength={1000}
                                                value={text}
                                                onChange={(e) =>
                                                    setText(e.target.value)
                                                }
                                                onKeyDown={(e) => {
                                                    if (e.key === "Escape")
                                                        setEditing(null);
                                                }}
                                            />
                                            <button disabled={busy}>
                                                {busy ? (
                                                    <LoadingSpinner label="Saving changes" />
                                                ) : (
                                                    "Save"
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditing(null)}
                                            >
                                                Cancel
                                            </button>
                                        </form>
                                    ) : (
                                        <span
                                            className={`min-w-0 flex-1 text-sm wrap-anywhere max-[650px]:text-[13px] ${item.done ? "text-[#707e73] line-through" : "text-[#314638]"}`}
                                        >
                                            {item.content}
                                        </span>
                                    )}
                                    <div className="flex gap-0.5 [&_button]:grid [&_button]:size-[27px] [&_button]:shrink-0 [&_button]:place-items-center [&_button]:rounded-[5px] [&_button]:bg-transparent [&_button]:text-[#718075] [&_button]:hover:bg-[#f1f5f1] [&_button]:hover:text-[#246b4d] max-[650px]:[&_button]:size-7">
                                        <button
                                            disabled={busy}
                                            aria-label={`Edit ${item.content}`}
                                            onClick={() => {
                                                setEditing(item._id);
                                                setText(item.content);
                                            }}
                                        >
                                            <Icon name="edit" />
                                        </button>
                                        <button
                                            disabled={busy}
                                            aria-label={`Delete ${item.content}`}
                                            onClick={() =>
                                                void mutate(() =>
                                                    api.deleteItem(
                                                        active._id,
                                                        item._id,
                                                    ),
                                                )
                                            }
                                        >
                                            <Icon name="trash" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {!visible.length && (
                                <div className="flex min-h-[155px] flex-col items-center justify-center gap-[7px] py-5 text-center text-[#637265] [&_b]:text-[15px] [&_b]:text-[#314d38] [&_span:last-child]:text-[13px] [&_span:last-child]:text-[#647367]">
                                    <Icon name="check" />
                                    <b>
                                        {search
                                            ? "No matching tasks"
                                            : filter === "Done"
                                              ? "Nothing completed yet"
                                              : "A little breathing room."}
                                    </b>
                                    <span>
                                        Add a task above whenever you’re ready.
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="flex min-h-[43px] flex-wrap items-center justify-between gap-2 py-2 text-sm text-[#657368] max-[650px]:text-[11px] ">
                            <span>
                                {busy ? (
                                    <LoadingSpinner
                                        label="Saving changes"
                                        size="small"
                                    />
                                ) : (
                                    "Tasks stored in your account"
                                )}
                            </span>
                            <span>{open} open tasks left</span>
                        </div>
                    </section>
                </>
            ) : (
                <section className="flex min-h-[155px] flex-col items-center justify-center gap-[7px] py-5 text-center text-[#637265] [&_b]:text-[15px] [&_b]:text-[#314d38] [&_span:last-child]:text-[13px] [&_span:last-child]:text-[#647367] ">
                    <Icon name="list" size={32} />
                    <h1>A fresh start.</h1>
                    <p>
                        Create your first list using “Add a list” to get
                        started.
                    </p>
                </section>
            )}
            <ConfirmationDialog
                title="Delete list?"
                description={`Delete “${listToDelete?.name ?? ""}” and all its tasks? This cannot be undone.`}
                confirmLabel="Delete list"
                busyLabel="Deleting…"
                variant="danger"
                icon={<Icon name="trash" size={22} />}
                open={listToDelete !== null}
                busy={busy}
                onCancel={() => setListToDelete(null)}
                onConfirm={async () => {
                    if (!listToDelete) return;

                    await mutate(() => api.deleteList(listToDelete.id));
                    setListToDelete(null);
                }}
            />
        </div>
    );
}
