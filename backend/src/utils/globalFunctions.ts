import { CookieOptions } from "express";

export function responseObject(input: {
    success: boolean;
    message: string;
    issues?: unknown[];
    data?: unknown;
}) {
    return input;
}

export function cookieOption(days = 1): CookieOptions {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: days * 86400000,
    };
}
