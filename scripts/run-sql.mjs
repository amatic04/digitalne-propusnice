import { readFile } from "node:fs/promises";
import { Pool } from "pg";

const fileName = process.argv[2];

if (!fileName) {
    throw new Error("Navedi naziv SQL datoteke iz mape database.");
}

if (!process.env.DATABASE_URL) {
    throw new Error("Nedostaje DATABASE_URL.");
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: true,
    connectionTimeoutMillis: 10000
});

async function runSql() {
    try {
        const fileUrl = new URL(
            `../database/${fileName}`,
            import.meta.url
        );

        const sql = await readFile(fileUrl, "utf8");
        const result = await pool.query(sql);

        console.log("SQL datoteka uspješno je izvršena.");

        if (result.rows.length > 0) {
            console.table(result.rows);
        }
    } catch (error) {
        console.error("Izvršavanje nije uspjelo:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

runSql();