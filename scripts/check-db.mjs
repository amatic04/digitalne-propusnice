import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
    throw new Error("Nedostaje DATABASE_URL u lokalnim postavkama.");
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: true,
    connectionTimeoutMillis: 10000
});

async function checkDatabase() {
    try {
        const result = await pool.query("SELECT 1 AS provjera");

        console.log("Povezivanje s bazom je uspjelo.");
        console.log(result.rows);
    } catch (error) {
        console.error("Povezivanje nije uspjelo:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

checkDatabase();