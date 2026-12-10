import { pool } from "../../core/database/connection";
import { cacheGetOrSet, cacheInvalidate, CACHE_KEYS } from "../../core/cache/redis";

export interface CarouselSlideDto {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  badgeText: string;
  ctaLabel: string;
  ctaLink: string;
  displayOrder: number;
  isActive: boolean;
  showOnLanding: boolean;
  showOnDashboard: boolean;
  createdAt: string;
  updatedAt: string;
}

function mapRow(row: any): CarouselSlideDto {
  return {
    id: Number(row.id),
    title: row.title || "",
    subtitle: row.subtitle || "",
    imageUrl: row.image_url || "",
    badgeText: row.badge_text || "",
    ctaLabel: row.cta_label || "",
    ctaLink: row.cta_link || "",
    displayOrder: Number(row.display_order || 0),
    isActive: Boolean(row.is_active),
    showOnLanding: Boolean(row.show_on_landing),
    showOnDashboard: Boolean(row.show_on_dashboard),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
  };
}

class CarouselService {
  private tableEnsured = false;

  private async ensureTable(): Promise<void> {
    if (this.tableEnsured) return;
    await pool.query(`
      CREATE TABLE IF NOT EXISTS carousel_slides (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(180) NOT NULL,
        subtitle VARCHAR(500) NOT NULL DEFAULT '',
        image_url VARCHAR(1000) NOT NULL,
        badge_text VARCHAR(80) NOT NULL DEFAULT '',
        cta_label VARCHAR(80) NOT NULL DEFAULT '',
        cta_link VARCHAR(500) NOT NULL DEFAULT '',
        display_order INT NOT NULL DEFAULT 1,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        show_on_landing BOOLEAN NOT NULL DEFAULT TRUE,
        show_on_dashboard BOOLEAN NOT NULL DEFAULT TRUE,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        INDEX idx_carousel_active_order (is_active, display_order)
      )
    `);
    this.tableEnsured = true;
  }

  private async invalidateCarouselCache(): Promise<void> {
    await cacheInvalidate(
      `${CACHE_KEYS.PUBLIC_CAROUSEL}:all`,
      `${CACHE_KEYS.PUBLIC_CAROUSEL}:landing`,
      `${CACHE_KEYS.PUBLIC_CAROUSEL}:dashboard`
    );
  }

  async listPublic(placement?: "landing" | "dashboard"): Promise<CarouselSlideDto[]> {
    const cacheKey = `${CACHE_KEYS.PUBLIC_CAROUSEL}:${placement || "all"}`;
    return cacheGetOrSet(cacheKey, async () => {
      await this.ensureTable();
      let sql = `SELECT * FROM carousel_slides WHERE is_active = TRUE`;
      if (placement === "landing") {
        sql += ` AND show_on_landing = TRUE`;
      } else if (placement === "dashboard") {
        sql += ` AND show_on_dashboard = TRUE`;
      }
      sql += ` ORDER BY display_order ASC, id ASC`;
      const [rows] = await pool.query<any[]>(sql);
      return (rows || []).map(mapRow);
    });
  }

  async listAdmin(): Promise<CarouselSlideDto[]> {
    await this.ensureTable();
    const [rows] = await pool.query<any[]>(
      `SELECT * FROM carousel_slides ORDER BY display_order ASC, id ASC`
    );
    return (rows || []).map(mapRow);
  }

  async createSlide(input: {
    title: string;
    subtitle?: string;
    imageUrl: string;
    badgeText?: string;
    ctaLabel?: string;
    ctaLink?: string;
    displayOrder?: number;
    isActive?: boolean;
    showOnLanding?: boolean;
    showOnDashboard?: boolean;
  }): Promise<CarouselSlideDto> {
    await this.ensureTable();
    const [maxRows] = await pool.query<any[]>(
      `SELECT COALESCE(MAX(display_order), 0) AS maxOrder FROM carousel_slides`
    );
    const nextOrder =
      input.displayOrder !== undefined ? input.displayOrder : Number(maxRows?.[0]?.maxOrder || 0) + 1;

    const [result] = await pool.query<any>(
      `INSERT INTO carousel_slides
        (title, subtitle, image_url, badge_text, cta_label, cta_link, display_order, is_active, show_on_landing, show_on_dashboard)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title.trim(),
        (input.subtitle || "").trim(),
        input.imageUrl.trim(),
        (input.badgeText || "").trim(),
        (input.ctaLabel || "").trim(),
        (input.ctaLink || "").trim(),
        nextOrder,
        input.isActive !== undefined ? input.isActive : true,
        input.showOnLanding !== undefined ? input.showOnLanding : true,
        input.showOnDashboard !== undefined ? input.showOnDashboard : true,
      ]
    );
    const [rows] = await pool.query<any[]>(
      `SELECT * FROM carousel_slides WHERE id = ? LIMIT 1`,
      [result.insertId]
    );
    await this.invalidateCarouselCache();
    return mapRow(rows[0]);
  }

  async updateSlide(
    id: number,
    input: {
      title?: string;
      subtitle?: string;
      imageUrl?: string;
      badgeText?: string;
      ctaLabel?: string;
      ctaLink?: string;
      displayOrder?: number;
      isActive?: boolean;
      showOnLanding?: boolean;
      showOnDashboard?: boolean;
    }
  ): Promise<CarouselSlideDto | null> {
    await this.ensureTable();
    const sets: string[] = [];
    const params: any[] = [];

    if (input.title !== undefined) {
      sets.push("title = ?");
      params.push(input.title.trim());
    }
    if (input.subtitle !== undefined) {
      sets.push("subtitle = ?");
      params.push(input.subtitle.trim());
    }
    if (input.imageUrl !== undefined) {
      sets.push("image_url = ?");
      params.push(input.imageUrl.trim());
    }
    if (input.badgeText !== undefined) {
      sets.push("badge_text = ?");
      params.push(input.badgeText.trim());
    }
    if (input.ctaLabel !== undefined) {
      sets.push("cta_label = ?");
      params.push(input.ctaLabel.trim());
    }
    if (input.ctaLink !== undefined) {
      sets.push("cta_link = ?");
      params.push(input.ctaLink.trim());
    }
    if (input.displayOrder !== undefined) {
      sets.push("display_order = ?");
      params.push(input.displayOrder);
    }
    if (input.isActive !== undefined) {
      sets.push("is_active = ?");
      params.push(input.isActive);
    }
    if (input.showOnLanding !== undefined) {
      sets.push("show_on_landing = ?");
      params.push(input.showOnLanding);
    }
    if (input.showOnDashboard !== undefined) {
      sets.push("show_on_dashboard = ?");
      params.push(input.showOnDashboard);
    }

    if (sets.length > 0) {
      params.push(id);
      await pool.query(`UPDATE carousel_slides SET ${sets.join(", ")} WHERE id = ?`, params);
    }

    const [rows] = await pool.query<any[]>(
      `SELECT * FROM carousel_slides WHERE id = ? LIMIT 1`,
      [id]
    );
    await this.invalidateCarouselCache();
    return rows?.[0] ? mapRow(rows[0]) : null;
  }

  async deleteSlide(id: number): Promise<void> {
    await this.ensureTable();
    await pool.query(`DELETE FROM carousel_slides WHERE id = ?`, [id]);
    await this.invalidateCarouselCache();
  }

  async reorderSlides(items: { id: number; displayOrder: number }[]): Promise<void> {
    await this.ensureTable();
    for (const item of items) {
      await pool.query(`UPDATE carousel_slides SET display_order = ? WHERE id = ?`, [
        item.displayOrder,
        item.id,
      ]);
    }
    await this.invalidateCarouselCache();
  }
}

export const carouselService = new CarouselService();
