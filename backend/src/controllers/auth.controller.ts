import { Request, Response, NextFunction } from "express";
import { User } from "../models/auth.model";
import { userSchemaValidate } from "./zod.sanitize";
import { cookieOption, responseObject } from "../utils/globalFunctions";
import { issueAccessToken } from "../lib/jwt.token";

export async function signup(req: Request, res: Response, next: NextFunction) {
    const parsed = userSchemaValidate.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({
            success: false,
            message: "validation failed",
            issues: parsed.error.issues.map((issue) => ({
                path: issue.path.join("."),
                issue: issue.message,
            })),
        });
        return;
    }
    try {
        const { email, password, name } = parsed.data;
        const user = await User.signup({ email, password, name });
        res.status(201).json({
            success: true,
            message: "Account created successfully",
        });
    } catch (err: any) {
        console.log(`Error: ${err}`);
        throw err;
    }
}

export async function login(req: Request, res: Response, next: NextFunction) {
    const { password, email } = req.body;
    try {
        const user = await User.login({ email, password });
        const token = issueAccessToken({ id: user._id });

        res.cookie("access_token", token, cookieOption()); // access token exp: 1day

        res.status(200).json(
            responseObject({
                success: true,
                message: "login successful",
                data: user,
            }),
        );
    } catch (err: any) {
        throw err;
    }
}

export function logout(req: Request, res: Response, next: NextFunction) {
    res.clearCookie("access_token", cookieOption());
    res.clearCookie("refresh_token", cookieOption(7));
    res.status(200).json(
        responseObject({
            success: true,
            message: "Log out successful",
        }),
    );
}

export async function me(req: Request, res: Response) {
    const user = await User.findById(req.user!.id).select("-password");
    res.json({ data: user });
}
