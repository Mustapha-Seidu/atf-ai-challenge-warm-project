import { model, Schema } from "mongoose";
import { IUser, userSchemaType } from "./typing";
import { ErrorHandler } from "../lib/customErrorHandler";
import validator from "validator";
import bcrypt from "bcryptjs";

const userSchema = new Schema<userSchemaType>({
    email: {
        type: String,
        unique: true,
        required: [true, "email is required"],
        set: (v: string) => {
            return v.trim().toLowerCase(); // save email as lower case only
        },
    },
    name: {
        type: String,
        default: "",
    },
    password: {
        type: String,
        min: 8,
        max: 32,
        required: [true, "Password is required"],
    },
});

function filterUserCredentials(user: any) {
    const { password, ...rest } = user._doc;
    return rest;
}

userSchema.statics.signup = async function (credentials) {
    const { password: pass, name } = credentials;
    const email =
        typeof credentials.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
    if (!pass || !email) {
        throw new ErrorHandler(
            "Email and Password are required",
            "MISSING-DATA",
            400,
        );
    }

    // validate email and password
    if (!validator.isEmail(email)) {
        throw new ErrorHandler("Enter a valid email", "INVALID", 400);
    }

    if (!validator.isStrongPassword(pass)) {
        throw new ErrorHandler(
            "Use at least 8 characters with uppercase, lowercase, a number and a symbol",
            "WEAK",
            400,
        );
    }

    // make sure there is no duplicate users
    const exist = await this.findOne({ email });
    if (exist) {
        throw new ErrorHandler("User already exist", "EXIST", 400);
    }

    // hash password
    const hash = await bcrypt.hash(pass, 10);

    // create user
    const user = await this.create({
        email: email,
        name: name,
        password: hash,
    });

    if (!user) {
        throw new ErrorHandler("Couldn't create user", "SERVER-ERROR", 500);
    }

    return filterUserCredentials(user);
};

userSchema.statics.login = async function (credentials) {
    const { password } = credentials;
    const email =
        typeof credentials.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";

    if (!email || typeof password !== "string" || !password) {
        throw new ErrorHandler(
            "Email and Password are required",
            "MISSING-DATA",
            400,
        );
    }

    const user = await this.findOne({ email });
    if (!user) {
        throw new ErrorHandler("Invalid email or password", "NOT-FOUND", 400);
    }

    // verify password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
        throw new ErrorHandler("Invalid email or password", "INVALID", 400);
    }

    return filterUserCredentials(user);
};

export const User = model<userSchemaType, IUser>("user", userSchema);
