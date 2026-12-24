import { Schema, model } from "mongoose";

const itemSchema = new Schema(
    {
        ownerId: { type: Schema.Types.ObjectId, required: true, index: true },
        listId: { type: Schema.Types.ObjectId, required: true, index: true },
        content: { type: String, required: true, trim: true, maxlength: 1000 },
        done: { type: Boolean, default: false },
    },
    { timestamps: true },
);
export const Item = model("item", itemSchema);
