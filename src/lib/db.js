import "server-only";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
    throw new Error("Nedostaje DATABASE_URL.");
}

export const pool =
    globalThis.postgresPool ??
    new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: true,
        max: 5,
        connectionTimeoutMillis: 10000
    });

if (process.env.NODE_ENV !== "production") {
    globalThis.postgresPool = pool;
}