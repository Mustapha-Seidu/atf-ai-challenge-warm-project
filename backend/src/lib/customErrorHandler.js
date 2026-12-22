export class ErrorHandler extends Error {
    message;
    statusCode;
    name;
    constructor(message, name, statusCode = 500) {
        super();
        this.message = message;
        this.statusCode = statusCode;
        this.name = name || "App error";
    }
}
export function globalErrorHandler(error, req, res, next) {
    res.status(error.statusCode ?? 500).json({
        message: error.message || 'Something went wrong'
    });
}
