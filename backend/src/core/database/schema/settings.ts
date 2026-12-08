import { mysqlTable, varchar, boolean, timestamp } from "drizzle-orm/mysql-core";

export const platform_settings = mysqlTable("platform_settings", {
  setting_key: varchar("setting_key", { length: 100 }).primaryKey(),
  require_email_verification: boolean("require_email_verification").notNull().default(false),
  show_carousel: boolean("show_carousel").notNull().default(true),
  updated_at: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PlatformSetting = typeof platform_settings.$inferSelect;
