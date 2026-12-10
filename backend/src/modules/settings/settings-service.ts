import { eq } from "drizzle-orm";
import { db, pool } from "../../core/database/connection";
import { platform_settings } from "../../core/database/schema/index";
import { cacheGetOrSet, cacheInvalidate, CACHE_KEYS } from "../../core/cache/redis";

const GLOBAL_SETTINGS_KEY = "global";

export interface PlatformSettingsDto {
  requireEmailVerification: boolean;
  showCarousel: boolean;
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
        show_carousel BOOLEAN NOT NULL DEFAULT TRUE,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    const [cols] = await pool.query<any[]>(
      `SHOW COLUMNS FROM platform_settings LIKE 'show_carousel'`
    );
    if (!Array.isArray(cols) || cols.length === 0) {
      await pool.query(
        `ALTER TABLE platform_settings ADD COLUMN show_carousel BOOLEAN NOT NULL DEFAULT TRUE AFTER require_email_verification`
      );
    }
    await pool.query(
      `INSERT IGNORE INTO platform_settings (setting_key, require_email_verification, show_carousel) VALUES (?, FALSE, TRUE)`,
      [GLOBAL_SETTINGS_KEY]
    );
    this.tableEnsured = true;
  }

  async getSettings(): Promise<PlatformSettingsDto> {
    return cacheGetOrSet(CACHE_KEYS.PUBLIC_SETTINGS, async () => {
      await this.ensureTable();
      const [row] = await db
        .select()
        .from(platform_settings)
        .where(eq(platform_settings.setting_key, GLOBAL_SETTINGS_KEY))
        .limit(1);

      if (!row) {
        return {
          requireEmailVerification: false,
          showCarousel: true,
          updatedAt: null,
        };
      }

      return {
        requireEmailVerification: Boolean(row.require_email_verification),
        showCarousel: row.show_carousel !== undefined ? Boolean(row.show_carousel) : true,
        updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
      };
    });
  }

  async isEmailVerificationRequired(): Promise<boolean> {
    const settings = await this.getSettings();
    return settings.requireEmailVerification;
  }

  async updateSettings(input: {
    requireEmailVerification?: boolean;
    showCarousel?: boolean;
  }): Promise<PlatformSettingsDto> {
    const current = await this.getSettings();
    const nextEmail =
      input.requireEmailVerification !== undefined
        ? input.requireEmailVerification
        : current.requireEmailVerification;
    const nextCarousel =
      input.showCarousel !== undefined ? input.showCarousel : current.showCarousel;

    await db
      .insert(platform_settings)
      .values({
        setting_key: GLOBAL_SETTINGS_KEY,
        require_email_verification: nextEmail,
        show_carousel: nextCarousel,
      })
      .onDuplicateKeyUpdate({
        set: {
          require_email_verification: nextEmail,
          show_carousel: nextCarousel,
        },
      });

    await cacheInvalidate(CACHE_KEYS.PUBLIC_SETTINGS);
    return this.getSettings();
  }
}

export const settingsService = new SettingsService();
