import { eq } from "drizzle-orm";
import { db, pool } from "../../core/database/connection";
import { platform_settings } from "../../core/database/schema/index";

const GLOBAL_SETTINGS_KEY = "global";

export interface PlatformSettingsDto {
  requireEmailVerification: boolean;
  updatedAt: string | null;
}

class SettingsService {
  private tableEnsured = false;

  private async ensureTable(): Promise<void> {
    if (this.tableEnsured) return;
    await pool.query(`
      CREATE TABLE IF NOT EXISTS platform_settings (
        setting_key VARCHAR(100) NOT NULL PRIMARY KEY,
        require_email_verification BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    await pool.query(
      `INSERT IGNORE INTO platform_settings (setting_key, require_email_verification) VALUES (?, FALSE)`,
      [GLOBAL_SETTINGS_KEY]
    );
    this.tableEnsured = true;
  }

  async getSettings(): Promise<PlatformSettingsDto> {
    await this.ensureTable();
    const [row] = await db
      .select()
      .from(platform_settings)
      .where(eq(platform_settings.setting_key, GLOBAL_SETTINGS_KEY))
      .limit(1);

    if (!row) {
      return {
        requireEmailVerification: false,
        updatedAt: null,
      };
    }

    return {
      requireEmailVerification: Boolean(row.require_email_verification),
      updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
    };
  }

  async isEmailVerificationRequired(): Promise<boolean> {
    const settings = await this.getSettings();
    return settings.requireEmailVerification;
  }

  async updateSettings(input: {
    requireEmailVerification: boolean;
  }): Promise<PlatformSettingsDto> {
    await this.ensureTable();
    await db
      .insert(platform_settings)
      .values({
        setting_key: GLOBAL_SETTINGS_KEY,
        require_email_verification: input.requireEmailVerification,
      })
      .onDuplicateKeyUpdate({
        set: {
          require_email_verification: input.requireEmailVerification,
        },
      });

    return this.getSettings();
  }
}

export const settingsService = new SettingsService();
