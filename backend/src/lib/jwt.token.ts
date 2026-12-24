import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import fs from "node:fs";
import path from "node:path";

function loadKey(variable: string, filename: string): Buffer {
    const encoded = process.env[variable];
    if (encoded) return Buffer.from(encoded, "base64");
    if (process.env.NODE_ENV === "production") {
        throw new Error(`${variable} is required in production`);
    }
    return fs.readFileSync(path.join(process.cwd(), "keys", filename));
}

const privateKey = loadKey("JWT_PRIVATE_KEY_BASE64", "private_T.key");
const publicKey = loadKey("JWT_PUBLIC_KEY_BASE64", "public_T.key");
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
