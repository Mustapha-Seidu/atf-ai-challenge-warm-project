export type BackendUser = { _id: string; email: string; name?: string };
export type BackendItem = { _id: string; content: string; done: boolean };
export type TodoList = { _id: string; name: string; items: BackendItem[] };
export class ApiError extends Error {
    constructor(
        message: string,
        public status: number,
    ) {
        super(message);
    }
}
async function request<T>(
    path: string,
    method = "GET",
    data?: unknown,
): Promise<T> {
    const response = await fetch(`/backend${path}`, {
        method,
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok)
        throw new ApiError(
            body?.message || "Unable to reach the server. Please try again.",
            response.status,
        );
    return body;
}
export const api = {
    me: () => request<{ data: BackendUser }>("/auth/me"),
    login: (data: { email: string; password: string }) =>
        request("/auth/login", "POST", data),
    signup: (data: { email: string; password: string; name: string }) =>
        request("/auth/signup", "POST", data),
    logout: () => request("/auth/logout", "POST"),
    lists: () => request<{ data: TodoList[] }>("/lists"),
    createList: (name: string) =>
        request<{ data: TodoList }>("/lists", "POST", { name }),
    renameList: (id: string, name: string) =>
        request(`/lists/${id}`, "PATCH", { name }),
    deleteList: (id: string) => request(`/lists/${id}`, "DELETE"),
    addItem: (id: string, content: string) =>
        request(`/lists/${id}/items`, "POST", { content }),
    updateItem: (
        id: string,
        item: string,
        data: { content?: string; done?: boolean },
    ) => request(`/lists/${id}/items/${item}`, "PATCH", data),
    deleteItem: (id: string, item: string) =>
        request(`/lists/${id}/items/${item}`, "DELETE"),
};
