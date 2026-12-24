import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import fs from "node:fs";
import path from "node:path";

const privateKey = fs.readFileSync(
    path.join(process.cwd(), "keys", "private_T.key"),
);
const publicKey = fs.readFileSync(
    path.join(process.cwd(), "keys", "public_T.key"),
);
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
