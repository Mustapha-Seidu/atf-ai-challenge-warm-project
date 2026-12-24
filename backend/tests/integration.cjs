const assert = require("node:assert/strict");
const base = process.env.TEST_API_URL || "http://localhost:8008";
function client() {
    let cookie = "";
    return async (path, method = "GET", data, status = 200) => {
        const res = await fetch(base + path, {
            method,
            headers: {
                "Content-Type": "application/json",
                Cookie: cookie,
                ...(process.env.TEST_APP_ORIGIN
                    ? { Origin: process.env.TEST_APP_ORIGIN }
                    : {}),
            },
            ...(data === undefined ? {} : { body: JSON.stringify(data) }),
        });
        const body = await res.json();
        assert.equal(
            res.status,
            status,
            `${method} ${path}: ${JSON.stringify(body)}`,
        );
        const cookies = res.headers.getSetCookie();
        if (
            process.env.REQUIRE_SECURE_COOKIE &&
            path === "/auth/login" &&
            status === 200
        ) {
            const session = cookies.find((value) =>
                value.startsWith("access_token="),
            );
            assert.ok(session, "Login must forward the session cookie");
            assert.match(session, /; HttpOnly/i);
            assert.match(session, /; Secure/i);
            assert.match(session, /; SameSite=Lax/i);
        }
        if (cookies.length)
            cookie = cookies.map((c) => c.split(";")[0]).join("; ");
        return body;
    };
}
(async () => {
    const a = client(),
        b = client(),
        guest = client();
    const email = `a${Date.now()}@example.com`,
        password = "Test!Pass123";
    await guest("/lists", "GET", undefined, 401);
    await a("/auth/signup", "POST", { email, password: "", name: "A" }, 400);
    await a("/auth/signup", "POST", { email, password, name: "A" }, 201);
    await a("/auth/signup", "POST", { email, password, name: "A" }, 400);
    await a("/auth/login", "POST", { email, password: "wrong" }, 400);
    await a("/auth/login", "POST", { email: email.toUpperCase(), password });
    assert.equal((await a("/auth/me")).data.email, email);
    const bEmail = `other${Date.now()}@example.com`;
    await b(
        "/auth/signup",
        "POST",
        { email: bEmail, password, name: "B" },
        201,
    );
    await b("/auth/login", "POST", { email: bEmail, password });
    const list = (await a("/lists", "POST", { name: "Groceries" }, 201)).data;
    const item = (
        await a(`/lists/${list._id}/items`, "POST", { content: "Milk" }, 201)
    ).data;
    assert.equal((await a("/lists")).data[0].items[0].content, "Milk");
    const anotherBrowser = client();
    await anotherBrowser("/auth/login", "POST", { email, password });
    assert.equal(
        (await anotherBrowser("/lists")).data[0].items[0].content,
        "Milk",
    );
    assert.equal((await b("/lists")).data.length, 0);
    for (const method of ["PATCH", "DELETE"]) {
        await b(
            `/lists/${list._id}`,
            method,
            method === "PATCH" ? { name: "stolen" } : undefined,
            404,
        );
        await b(
            `/lists/${list._id}/items/${item._id}`,
            method,
            method === "PATCH" ? { done: true } : undefined,
            404,
        );
    }
    await b(`/lists/${list._id}/items`, "POST", { content: "intrusion" }, 404);
    await a("/lists/not-an-id", "PATCH", { name: "bad" }, 404);
    await a(
        `/lists/${list._id}/items/${item._id}`,
        "PATCH",
        { done: "yes" },
        400,
    );
    await a(`/lists/${list._id}/items/${item._id}`, "PATCH", {
        content: "Bread",
        done: true,
    });
    assert.equal((await a("/lists")).data[0].items[0].done, true);
    await a(`/lists/${list._id}/items/${item._id}`, "PATCH", { done: false });
    await a(`/lists/${list._id}`, "PATCH", { name: "Shopping" });
    assert.equal((await a("/lists")).data[0].name, "Shopping");
    await a(`/lists/${list._id}/items/${item._id}`, "DELETE");
    assert.equal((await a("/lists")).data[0].items.length, 0);
    await a(`/lists/${list._id}/items`, "POST", { content: "Clean up" }, 201);
    await a(`/lists/${list._id}`, "DELETE");
    assert.equal((await a("/lists")).data.length, 0);
    await a("/auth/logout", "POST");
    await a("/auth/me", "GET", undefined, 401);
    console.log(
        "PASS: authentication, cookies, validation, list/item CRUD, persistence and account isolation",
    );
})().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
