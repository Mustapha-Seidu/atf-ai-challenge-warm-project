const { generateKeyPairSync } = require("node:crypto");
const { writeFileSync } = require("node:fs");
const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
    publicKeyEncoding: { type: "spki", format: "pem" },
});
writeFileSync(
    ".env.docker",
    [
        `JWT_PRIVATE_KEY_BASE64=${Buffer.from(privateKey).toString("base64")}`,
        `JWT_PUBLIC_KEY_BASE64=${Buffer.from(publicKey).toString("base64")}`,
        "",
    ].join("\n"),
    { mode: 0o600, flag: "wx" },
);
console.log(
    "Created .env.docker for local/CI tests. Existing files are never overwritten.",
);
