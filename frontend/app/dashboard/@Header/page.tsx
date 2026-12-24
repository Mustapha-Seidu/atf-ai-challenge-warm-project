"use client";

import { useAuth } from "@/context/auth.context";
import { Icon } from "@/app/lib/icons";

export default function Header() {
    const { user, search, setSearch } = useAuth();
    if (!user) {
        return null;
    }

    return (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dce4dc] bg-white p-[18px] min-[701px]:h-[65px] min-[701px]:flex-nowrap min-[701px]:px-[30px] min-[701px]:py-0 min-[901px]:px-[54px]">
            <div className="min-w-0 wrap-anywhere text-[13px] text-[#657267] max-[650px]:text-xs [&_b]:font-semibold [&_b]:text-[#33483a]">
                Welcome back, <b>{user?.name || user?.email}</b>
            </div>
            <label className=" flex h-8 w-full items-center gap-2 rounded-md border border-[#dce5dc] bg-white px-2 text-[#65776a] min-[701px]:w-[205px] [&_input]:w-full [&_input]:min-w-0 [&_input]:border-0 [&_input]:bg-transparent [&_input]:text-sm [&_input]:text-[#192a21] [&_input]:placeholder:text-[#738176]">
                <Icon name="search" />
                <input
                    aria-label="Search tasks in selected list"
                    placeholder="Search tasks…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </label>
        </header>
    );
}
