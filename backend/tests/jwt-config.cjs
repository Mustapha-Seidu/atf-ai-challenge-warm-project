const assert = require("node:assert/strict");
const { generateKeyPairSync } = require("node:crypto");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

function pair(bits = 2048) {
    const keys = generateKeyPairSync("rsa", {
        modulusLength: bits,
        privateKeyEncoding: { type: "pkcs8", format: "pem" },
        publicKeyEncoding: { type: "spki", format: "pem" },
    });
    return {
        JWT_PRIVATE_KEY_BASE64: Buffer.from(keys.privateKey).toString("base64"),
        JWT_PUBLIC_KEY_BASE64: Buffer.from(keys.publicKey).toString("base64"),
    };
}

function run(keys) {
    const result = spawnSync(process.execPath, ["scripts/check-jwt-keys.cjs"], {
        cwd: path.resolve(__dirname, ".."),
        env: { ...process.env, NODE_ENV: "production", ...keys },
        encoding: "utf8",
    });
    if (result.error) throw result.error;
    return result;
}

const valid = pair();
const success = run(valid);
assert.equal(success.status, 0, success.stderr);
assert.match(success.stdout, /PASS/);

for (const variable of Object.keys(valid)) {
    const malformed = run({
        ...valid,
        [variable]: Buffer.from("not a PEM key").toString("base64"),
    });
    assert.equal(malformed.status, 1);
    assert.ok(malformed.stderr.includes(variable));
    assert.ok(!malformed.stderr.includes(valid.JWT_PRIVATE_KEY_BASE64));

    const missing = run({ ...valid, [variable]: "" });
    assert.equal(missing.status, 1);
    assert.ok(missing.stderr.includes(variable));
}

const mismatch = run({
    ...valid,
    JWT_PUBLIC_KEY_BASE64: pair().JWT_PUBLIC_KEY_BASE64,
});
assert.equal(mismatch.status, 1);
assert.match(mismatch.stderr, /does not match/);

const tooSmall = run(pair(1024));
assert.equal(tooSmall.status, 1);
assert.match(tooSmall.stderr, /at least 2048 bits/);
console.log(
    "PASS: valid JWT round trip; malformed, missing, mismatched and undersized keys rejected safely",
);
