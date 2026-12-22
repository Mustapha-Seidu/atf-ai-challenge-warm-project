import mongoose from "mongoose";
import { itemSchemaType } from "./typing";
import { ErrorHandler } from "../lib/customErrorHandler";


const itemSchema = new mongoose.Schema<itemSchemaType>({
    ownerId:{
        type: mongoose.Types.ObjectId,
        require: [true, 'Every item must have an owner.']
    },
    content: {
        type: String,
        require: [true, 'Item must have content'],
        set: (v: string) => v.trim()
    }, 
    done: {
        type: Boolean,
        default: false
    }
}, {timestamps: true})


// mongodb statics method


export const Item = mongoose.model('item', itemSchema);