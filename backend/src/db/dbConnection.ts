import mongoose from 'mongoose'
import { ErrorHandler } from '../lib/customErrorHandler'


export async function connectDB(callback: (err: string | null, success: string | null) => void){
    try{
        if(!process.env.MONGO_URL){
            throw new ErrorHandler("[MONGODB URL] is defined", "CONNECTION", 500)
        }

        // already connected
        if(mongoose.connection.readyState == 1) return;

        await mongoose.connect(process.env.MONGO_URL);
        callback(null, "DB connected successfully")
    } catch(err: any){
        callback(err.message || "DB refused to connect", null)
        throw err;
    }
}