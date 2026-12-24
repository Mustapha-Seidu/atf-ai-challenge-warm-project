const assert = require("node:assert/strict");
const base = (process.env.TEST_APP_URL || "http://localhost:3000").replace(
    /\/$/,
    "",
);
const expected = process.env.EXPECTED_VERSION;
const attempts = Number(process.env.HEALTH_ATTEMPTS || 1);

async function checkHealth() {
    for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
            const response = await fetch(`${base}/health`, {
                signal: AbortSignal.timeout(10000),
            });
            const body = await response.json();
            assert.equal(response.status, 200);
            assert.equal(body.ok, true);
            if (expected) {
                assert.equal(body.version, expected);
                assert.equal(body.backendVersion, expected);
            }
            return;
        } catch {
            if (attempt === attempts)
                throw new Error(
                    "Health check failed or deployed frontend/backend versions do not match the release",
                );
            await new Promise((resolve) => setTimeout(resolve, 5000));
        }
    }
}

(async () => {
    await checkHealth();
    for (const path of ["/auth/login", "/auth/signup", "/dashboard"]) {
        const response = await fetch(base + path, {
            signal: AbortSignal.timeout(10000),
        });
        assert.equal(response.status, 200, path);
        assert.match(response.headers.get("content-type"), /text\/html/);
    }
    const rejected = await fetch(`${base}/backend/lists`, {
        method: "POST",
        headers: {
            Origin: "https://foreign.invalid",
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: "Must not be created" }),
        signal: AbortSignal.timeout(10000),
    });
    assert.equal(
        rejected.status,
        403,
        "Foreign origins must be rejected through the proxy",
    );
    const oversized = await fetch(`${base}/backend/lists`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "x".repeat(16384) }),
        signal: AbortSignal.timeout(10000),
    });
    assert.equal(
        oversized.status,
        413,
        "Request-size limits must survive proxying",
    );
    console.log(
        "PASS: frontend pages, backend readiness, release versions, origin rejection and request limits",
    );
})().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
