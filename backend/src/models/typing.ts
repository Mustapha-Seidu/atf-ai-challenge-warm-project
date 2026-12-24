import mongoose, { Document, Model } from "mongoose";

export type userSchemaType = {
    email: string;
    password: string;
    name?: string;
};

export type itemSchemaType = {
    ownerId: mongoose.Types.ObjectId;
    content: string;
    title: string;
    done?: boolean;
};

export interface IUser extends Model<userSchemaType, {}> {
    signup: (data: { password: string; email: string; name?: string }) => void;
    login: (data: { password: string; email: string }) => any; // for now
}
