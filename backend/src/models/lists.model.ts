import { Schema, model } from "mongoose";

const schema = new Schema(
    {
        ownerId: { type: Schema.Types.ObjectId, required: true, index: true },
        name: { type: String, required: true, trim: true, maxlength: 100 },
        deleted: { type: Boolean, default: false },
    },
    { timestamps: true },
);
export const List = model("list", schema);
