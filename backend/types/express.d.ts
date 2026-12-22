import "express"
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string | any,
                email?: string,
                role?: string
            }
        }
    }
}