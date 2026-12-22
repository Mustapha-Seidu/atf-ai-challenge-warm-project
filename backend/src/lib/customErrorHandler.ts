import { NextFunction, Request, Response } from "express";

export class ErrorHandler extends Error {
    message: string;
    statusCode: number;
    name: string;
    constructor(message: string, name?: string, statusCode: number = 500){
        super();
        this.message = message;
        this.statusCode = statusCode
        this.name = name || "App error";
    } 
}


export function globalErrorHandler(error: any, req: Request, res: Response, next: NextFunction){
    res.status(error.statusCode ?? 500).json({
        message: error.message || 'Something went wrong'
    })
}