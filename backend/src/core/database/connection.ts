import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { env } from "../config/env";
import * as schema from "./schema/index";

const isLocalDb = env.DB_HOST === "127.0.0.1" || env.DB_HOST === "localhost";

export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: env.DB_CONNECTION_LIMIT,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  ...(isLocalDb ? { allowPublicKeyRetrieval: true } : {}),
});

export const db = drizzle(pool, { schema, mode: "default" });
