import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

export class ErrorHandler extends Error {
    constructor(
        message: string,
        name = "App error",
        public statusCode = 500,
    ) {
        super(message);
        this.name = name;
    }
}
export const globalErrorHandler: ErrorRequestHandler = (
    error,
    req,
    res,
    next,
) => {
    if (res.headersSent) {
        next(error);
        return;
    }
    if (error instanceof ZodError) {
        res.status(400).json({
            message: error.issues.map((i) => i.message).join(". "),
        });
        return;
    }
    if (error.code === 11000) {
        res.status(409).json({
            message: "An account with this email already exists",
        });
        return;
    }
    const status = error.statusCode || error.status || 500;
    res.status(status).json({
        message:
            status >= 500
                ? "The server could not complete your request. Please try again."
                : error.message,
    });
};
