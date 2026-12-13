import { pool } from "./connection";

let softDeleteSchemaReady: Promise<void> | null = null;

/**
 * Ensures the `users` table has soft-delete columns and index.
 * Safe to call repeatedly; caches the completed migration promise.
 */
export async function ensureSoftDeleteColumns(): Promise<void> {
  if (!softDeleteSchemaReady) {
    softDeleteSchemaReady = (async () => {
      const [cols]: any = await pool.query(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'
         AND COLUMN_NAME IN ('is_deleted', 'deleted_at', 'deleted_by', 'deleted_email', 'deleted_mobile')`
      );
      const existing = new Set((cols as Array<{ COLUMN_NAME: string }>).map((c) => c.COLUMN_NAME));
      const alters: string[] = [];
      if (!existing.has("is_deleted")) {
        alters.push("ADD COLUMN is_deleted BOOLEAN NOT NULL DEFAULT FALSE AFTER mfa_secret_enc");
      }
      if (!existing.has("deleted_at")) {
        alters.push("ADD COLUMN deleted_at DATETIME(3) NULL AFTER is_deleted");
      }
      if (!existing.has("deleted_by")) {
        alters.push("ADD COLUMN deleted_by BIGINT UNSIGNED NULL AFTER deleted_at");
      }
      if (!existing.has("deleted_email")) {
        alters.push("ADD COLUMN deleted_email VARCHAR(255) NULL AFTER deleted_by");
      }
      if (!existing.has("deleted_mobile")) {
        alters.push("ADD COLUMN deleted_mobile VARCHAR(20) NULL AFTER deleted_email");
      }
      if (alters.length > 0) {
        await pool.query(`ALTER TABLE users ${alters.join(", ")}`);
      }
      const [idx]: any = await pool.query(
        `SHOW INDEX FROM users WHERE Key_name = 'idx_users_is_deleted'`
      );
      if (!idx || idx.length === 0) {
        await pool.query(`CREATE INDEX idx_users_is_deleted ON users (is_deleted)`).catch(() => {});
      }
    })().catch((err) => {
      softDeleteSchemaReady = null;
      throw err;
    });
  }
  return softDeleteSchemaReady;
}
