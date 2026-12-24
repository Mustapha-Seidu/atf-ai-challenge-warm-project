import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
    const uri = process.env.MONGO_URL;
    if (!uri) throw new Error("MONGO_URL is missing. Set it in backend/.env.");
    if (mongoose.connection.readyState === 1) return;
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
}

export function connectionFailureMessage(error: unknown): string {
    const name = error instanceof Error ? error.name : "";
    if (name === "MongooseServerSelectionError") {
        return "Database connection failed. Check Atlas Network Access (allow this machine’s current public IP), cluster availability, and outbound network access to port 27017. If the connection reports a TLS alert, also check VPN or network TLS filtering. The API has not started.";
    }
    // Do not print connection strings or credentials from driver errors.
    if (!process.env.MONGO_URL)
        return "MONGO_URL is missing. Set it in backend/.env.";
    return "Database connection failed. Verify MONGO_URL and the database user credentials in backend/.env. The API has not started.";
}
