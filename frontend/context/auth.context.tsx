"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";
import { api, ApiError, BackendUser, TodoList } from "@/app/lib/api";

function useWorkspace() {
    const [user, setUser] = useState<BackendUser | null>(null);
    const [lists, setLists] = useState<TodoList[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedId, setSelectedId] = useState("");
    const [search, setSearch] = useState("");
    const [busy, setBusy] = useState(false);

    async function refresh() {
        const result = await api.lists();
        setLists(result.data);
    }

    async function restore() {
        setLoading(true);
        setError("");
        try {
            const result = await api.me();
            setUser(result.data);
            await refresh();
            setError("");
        } catch (e) {
            if (e instanceof ApiError && e.status === 401) {
                setUser(null);
                setLists([]);
            } else
                setError(
                    e instanceof Error ? e.message : "Could not load workspace",
                );
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        const timer = setTimeout(() => void restore(), 0);
        return () => clearTimeout(timer); // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function mutate(action: () => Promise<unknown>) {
        setBusy(true);
        setError("");
        try {
            await action();
            await refresh();
            return true;
        } catch (e) {
            if (e instanceof ApiError && e.status === 401) {
                setUser(null);
                setLists([]);
                setError("");
                return false;
            }
            setError(e instanceof Error ? e.message : "Could not save changes");
            return false;
        } finally {
            setBusy(false);
        }
    }

    async function logout() {
        setBusy(true);
        try {
            await api.logout();
            setUser(null);
            setLists([]);
            setSelectedId("");
            setSearch("");
            setError("");
        } catch {
            setError("Sign out failed. Please try again.");
        } finally {
            setBusy(false);
        }
    }
    return {
        user,
        lists,
        loading,
        error,
        selectedId,
        setSelectedId,
        search,
        setSearch,
        busy,
        mutate,
        restore,
        logout,
        active: lists.find((l) => l._id === selectedId) ?? lists[0],
    };
}
const AuthContext = createContext<ReturnType<typeof useWorkspace> | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const value = useWorkspace();
    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

export function useAuth() {
    const value = useContext(AuthContext);
    if (!value) throw new Error("Missing AuthProvider");
    return value;
}
