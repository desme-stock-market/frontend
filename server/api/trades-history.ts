import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
    host: process.env.POSTGRES_HOST || "postgres",
    port: 5432,
    user: "postgres",
    password: "postgres",
    database: "trading",
});

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const limit = parseInt(query.limit as string) || 100;
    const offset = parseInt(query.offset as string) || 0;

    try {
        const result = await pool.query(
            "SELECT trade_id, price, amount, timestamp FROM trades ORDER BY timestamp DESC LIMIT $1 OFFSET $2",
            [limit, offset],
        );
        return result.rows;
    } catch (error) {
        console.error("Failed to fetch trades history:", error);
        return [];
    }
});
