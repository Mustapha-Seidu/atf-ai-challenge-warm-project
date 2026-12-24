import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import fs from "node:fs";
import path from "node:path";
import { createPrivateKey, createPublicKey, type KeyObject } from "node:crypto";

function loadKey(variable: string, filename: string): Buffer {
    const supplied = process.env[variable]?.trim();
    if (!supplied) {
        if (process.env.NODE_ENV === "production") {
            throw new Error(
                `${variable} is missing or empty on this backend service. Set it in the active Railway environment, apply the changes, and redeploy.`,
            );
        }
    } else {
        if (supplied.includes("-----BEGIN ")) {
            throw new Error(
                `${variable} contains raw PEM text. Paste only the output of base64 encoding the complete PEM file.`,
            );
        }
        if (supplied.startsWith(`${variable}=`)) {
            throw new Error(
                `${variable} includes the variable assignment. Paste only its base64 value into Railway's Value field.`,
            );
        }
        const encoded = supplied.replace(/\s/g, "");
        if (
            !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(
                encoded,
            )
        ) {
            throw new Error(
                `${variable} is not valid base64. Copy the full command output without quotes, backticks, labels or extra characters.`,
            );
        }
        return Buffer.from(encoded, "base64");
    }
    return fs.readFileSync(path.join(process.cwd(), "keys", filename));
}

function parseKey(
    variable: string,
    filename: string,
    kind: "private" | "public",
): KeyObject {
    // Keep loading/format errors outside the crypto parser catch so their
    // precise diagnostic is preserved. Never include key contents in errors.
    const pem = loadKey(variable, filename);
    const text = pem.toString("utf8").trim();
    if (
        Buffer.from(text, "base64").toString("utf8").startsWith("-----BEGIN ")
    ) {
        throw new Error(
            `${variable} appears to be base64-encoded twice. Encode the original PEM file exactly once.`,
        );
    }
    if (
        text.includes("ENCRYPTED PRIVATE KEY") ||
        text.includes("Proc-Type: 4,ENCRYPTED")
    ) {
        throw new Error(
            `${variable} decodes to an encrypted private key. This service requires an unencrypted PEM protected as a sealed Railway variable.`,
        );
    }
    if (
        kind === "private" &&
        /-----BEGIN (?:RSA )?PUBLIC KEY-----/.test(text)
    ) {
        throw new Error(
            `${variable} contains a PUBLIC key. Use private_T.key for JWT_PRIVATE_KEY_BASE64.`,
        );
    }
    if (kind === "public" && text.includes("PRIVATE KEY-----")) {
        throw new Error(
            `${variable} contains a PRIVATE key. Use public_T.key for JWT_PUBLIC_KEY_BASE64.`,
        );
    }
    if (text.includes("\\n")) {
        throw new Error(
            `${variable} decodes to literal backslash-n characters instead of PEM line breaks. Base64-encode the original PEM file directly.`,
        );
    }
    let key: KeyObject;
    try {
        key = kind === "private" ? createPrivateKey(pem) : createPublicKey(pem);
    } catch {
        throw new Error(
            `${variable} decodes successfully, but the contents are not a valid RSA ${kind} PEM. Verify you encoded the correct complete file, including its BEGIN/END lines.`,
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
