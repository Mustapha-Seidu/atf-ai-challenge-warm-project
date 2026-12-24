import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import fs from "node:fs";
import path from "node:path";
import { createPrivateKey, createPublicKey, type KeyObject } from "node:crypto";

function loadKey(variable: string, filename: string): Buffer {
    const encoded = process.env[variable];
    if (encoded) return Buffer.from(encoded, "base64");
    if (process.env.NODE_ENV === "production") {
        throw new Error(`${variable} is required in production`);
    }
    return fs.readFileSync(path.join(process.cwd(), "keys", filename));
}

function parseKey(
    variable: string,
    filename: string,
    kind: "private" | "public",
): KeyObject {
    let key: KeyObject;
    try {
        const pem = loadKey(variable, filename);
        key = kind === "private" ? createPrivateKey(pem) : createPublicKey(pem);
    } catch {
        throw new Error(
            `${variable} must contain the base64 encoding of a valid, unencrypted RSA ${kind} PEM key. For local file-based setup, check keys/${filename}.`,
        );
    }
    if (
        key.asymmetricKeyType !== "rsa" ||
        (key.asymmetricKeyDetails?.modulusLength ?? 0) < 2048
    ) {
        throw new Error(
            `${variable} must be an RSA key of at least 2048 bits for RS256.`,
        );
    }
    return key;
}

const privateKey = parseKey(
    "JWT_PRIVATE_KEY_BASE64",
    "private_T.key",
    "private",
);
const publicKey = parseKey("JWT_PUBLIC_KEY_BASE64", "public_T.key", "public");
const derivedPublic = createPublicKey(privateKey).export({
    type: "spki",
    format: "der",
});
const suppliedPublic = publicKey.export({ type: "spki", format: "der" });
if (!derivedPublic.equals(suppliedPublic)) {
    throw new Error(
        "JWT_PUBLIC_KEY_BASE64 does not match JWT_PRIVATE_KEY_BASE64. Encode both PEM files from the same RSA key pair.",
    );
}

const options = { issuer: "surgiTech-api", audience: "my client" };

export function issueAccessToken(payload: {
    id: mongoose.Schema.Types.ObjectId;
}) {
    return jwt.sign({ id: String(payload.id) }, privateKey, {
        ...options,
        algorithm: "RS256",
        expiresIn: "1d",
    });
}

export function verifyAccessToken(token: string) {
    return jwt.verify(token, publicKey, {
        ...options,
        algorithms: ["RS256"],
    }) as { id: mongoose.Schema.Types.ObjectId };
}
