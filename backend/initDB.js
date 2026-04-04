import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const initializeDB = async () => {
    try {
        console.log("Connecting to MySQL server to initialize database...");

        // Connect without a specific database to create it first
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            port: process.env.DB_PORT || 4000,
            multipleStatements: true,
            ssl: {
                rejectUnauthorized: true,
            }
        });

        const schemaPath = path.join(__dirname, "config", "schema.sql");
        const schema = fs.readFileSync(schemaPath, "utf-8");

        console.log("Executing schema.sql...");
        await connection.query(schema);

        console.log("Database and tables initialized successfully!");

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error("Failed to initialize database:", error);
        process.exit(1);
    }
};

initializeDB();
