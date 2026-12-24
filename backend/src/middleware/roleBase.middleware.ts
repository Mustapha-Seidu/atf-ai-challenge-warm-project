import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../lib/jwt.token";
import { User } from "../models/auth.model";

export async function requireAuth(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const payload = verifyAccessToken(req.cookies.access_token);
        if (!(await User.exists({ _id: payload.id })))
            throw new Error("Invalid session");
        req.user = payload;
    } catch {
        res.status(401).json({
            message: "Your session has expired. Please sign in.",
        });
        return;
    }
    next();
}
