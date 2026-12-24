import type { Server } from "node:http";
import express, { NextFunction, Request, Response } from "express";
import authRoutes from "./routes/auth.routes";
import { globalErrorHandler } from "./lib/customErrorHandler";
import { connectDB, connectionFailureMessage } from "./db/dbConnection";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import mongoSanitize from "express-mongo-sanitize";
import bodyParser from "body-parser";
import { xss } from "express-xss-sanitizer";
import { requireAuth } from "./middleware/roleBase.middleware";
import itemsRoute from "./routes/items.routes";

const app = express();
app.use((req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        const origin = req.get("origin");
        const allowed = process.env.APP_ORIGIN || "http://localhost:3000";
        if (origin && origin !== allowed) {
            res.status(403).json({ message: "Request origin is not allowed" });
            return;
        }
    }
    next();
});

app.use(bodyParser.json({ limit: "1kb" }));
app.use(bodyParser.urlencoded({ limit: "1kb", extended: true }));
app.use(xss()); // prevent XSS

// To make req.query writable to prevent reassigning error in express: v5
app.use((req, res, next) => {
    Object.defineProperty(req, "query", {
        value: { ...req.query },
        writable: true,
        configurable: true,
        enumerable: true,
    });
    next();
});

// replace object keys starting with '$' to '-'
app.use(mongoSanitize({ allowDots: true, replaceWith: "-" }));

app.disable("x-powered-by");
app.use(express.json());
app.use(cookieParser());

const PORT = Number(process.env.PORT || 8000);
let server: Server | undefined;

process.on("SIGTERM", () => {
    const deadline = setTimeout(() => process.exit(1), 10000);
    deadline.unref();
    if (!server) {
        void mongoose.disconnect().finally(() => process.exit(0));
        return;
    }
    server.close(() => {
        void mongoose.disconnect().finally(() => process.exit(0));
    });
});

connectDB()
    .then(() => {
        server = app.listen(PORT, "::", () => {
            console.log(`server listening on http://localhost:${PORT}`);
        });
        console.log("DB connected successfully");
    })
    .catch((error: unknown) => {
        console.error(connectionFailureMessage(error));
        process.exitCode = 1;
    });

app.get("/test", requireAuth, (req, res, next) => {
    res.status(200).json({
        dashboard: req.user,
    });
});

// health check
app.get("/health", (req, res, next) => {
    res.status(200).json({ ok: true });
});

// ensure all required service is connected
app.get("/ready-check", (req, res, next) => {
    if (mongoose.connection.readyState == 1) {
        res.status(200).json({
            ready: true,
            version: process.env.APP_VERSION || "development",
        });
        return;
    }
    res.status(503).json({
        ready: false,
    });
});

// routes
app.use("/auth", authRoutes);
app.use("/lists", itemsRoute);

// handle unmatched routes
app.use((req, res, next) => {
    res.status(404).json({
        message: "page not found",
    });
});

// global error handler
app.use(globalErrorHandler);
