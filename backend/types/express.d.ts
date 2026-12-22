import "express";
import mongoose from "mongoose";

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: mongoose.Schema.Types.ObjectId,
                email?: string,
                role?: string
            }
        }
    }
}