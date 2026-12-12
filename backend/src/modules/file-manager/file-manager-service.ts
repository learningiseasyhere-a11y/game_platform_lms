import fs from "fs/promises";
import fssync from "fs";
import path from "path";
import crypto from "crypto";
import AdmZip from "adm-zip";
import { eq } from "drizzle-orm";
import { pool, db } from "../../core/database/connection";
import { sessions, users } from "../../core/database/schema/index";
import { env } from "../../core/config/env";
import { cacheGetOrSet, cacheInvalidate } from "../../core/cache/redis";
import { hashToken } from "../../core/security/tokens";
import {
  isR2Enabled,
  r2PutObject,
  r2GetObjectBuffer,
  r2HeadObject,
  r2ListDirectory,
  r2ListKeys,
  r2CopyObject,
  r2DeleteObject,
  r2DeletePrefix,
} from "../../core/storage/r2-client";
import { BadRequestError, NotFoundError } from "../../core/errors/app-error";

export const STORAGE_ROOT = path.resolve(__dirname, "../../../storage");
const VISIBILITY_CACHE_KEY = "lms:cache:fm:visibility";
const R2_VISIBILITY_KEY = ".lms-visibility.json";
const MAX_EDITABLE_BYTES = 5 * 1024 * 1024; // 5 MB

const EDITABLE_EXTENSIONS = new Set([
  ".html",
  ".htm",
  ".js",
  ".mjs",
  ".cjs",
  ".css",
  ".json",
  ".txt",
  ".xml",
  ".svg",
  ".md",
  ".csv",
  ".yml",
  ".yaml",
  ".ini",
  ".conf",
]);

export type VisibilityType = "PUBLIC" | "PRIVATE";

export interface FileManagerItem {
  name: string;
  relativePath: string;
  type: "directory" | "file";
  size: number;
  modifiedAt: string;
  extension: string;
  isZip: boolean;
  isEditable: boolean;
  visibility: VisibilityType | null;
  effectiveVisibility: VisibilityType;
  publicPath: string;
}

class FileManagerService {
  private tableEnsured = false;

  async ensureStorageDirs(): Promise<void> {
    if (isR2Enabled()) return;
    await fs.mkdir(path.join(STORAGE_ROOT, "activities"), { recursive: true });
    await fs.mkdir(path.join(STORAGE_ROOT, "carousel"), { recursive: true });
  }

  private async ensureTable(): Promise<void> {
    if (this.tableEnsured) return;
    await pool.query(`
      CREATE TABLE IF NOT EXISTS storage_access_rules (
        relative_path VARCHAR(500) NOT NULL PRIMARY KEY,
        visibility ENUM('PUBLIC', 'PRIVATE') NOT NULL DEFAULT 'PUBLIC',
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
      )
    `);
    this.tableEnsured = true;
  }

  private async syncVisibilityToR2(): Promise<void> {
    if (!isR2Enabled()) return;
    await cacheInvalidate(VISIBILITY_CACHE_KEY);
    const map = await this.getVisibilityMap();
    await r2PutObject(
      R2_VISIBILITY_KEY,
      JSON.stringify(map),
      "application/json; charset=utf-8"
    ).catch((err) => {
      console.warn("⚠️ Failed to sync .lms-visibility.json to R2:", err?.message || err);
    });
  }

  normalizeRelativePath(inputPath?: string): string {
    const raw = (inputPath || "").replace(/\\/g, "/").trim();
    const trimmed = raw.replace(/^\/+|\/+$/g, "");
    if (!trimmed || trimmed === ".") return "";
    if (trimmed.includes("\0")) {
      throw new BadRequestError("Invalid path");
    }
    const resolved = path.resolve(STORAGE_ROOT, trimmed);
    if (resolved !== STORAGE_ROOT && !resolved.startsWith(STORAGE_ROOT + path.sep)) {
      throw new BadRequestError("Path traversal is not allowed");
    }
    return path.relative(STORAGE_ROOT, resolved).replace(/\\/g, "/");
  }

  resolveSafePath(relPath?: string): { relativePath: string; absolutePath: string } {
    const relativePath = this.normalizeRelativePath(relPath);
    const absolutePath = relativePath ? path.resolve(STORAGE_ROOT, relativePath) : STORAGE_ROOT;
    if (absolutePath !== STORAGE_ROOT && !absolutePath.startsWith(STORAGE_ROOT + path.sep)) {
      throw new BadRequestError("Invalid target path");
    }
    return { relativePath, absolutePath };
  }

  validateItemName(name: string): string {
    const clean = name.trim();
    if (!clean || clean === "." || clean === "..") {
      throw new BadRequestError("Invalid file or folder name");
    }
    if (/[\\/\0]/.test(clean)) {
      throw new BadRequestError("Name cannot contain slashes");
    }
    return clean;
  }

  toPublicPath(relativePath: string): string {
    if (isR2Enabled() && env.R2_PUBLIC_BASE_URL) {
      return relativePath ? `${env.R2_PUBLIC_BASE_URL}/${relativePath}` : `${env.R2_PUBLIC_BASE_URL}/`;
    }
    if (!relativePath) return "/storage-files/";
    if (relativePath === "activities" || relativePath.startsWith("activities/")) {
      const sub = relativePath.slice("activities".length);
      return `/activities-storage${sub}`;
    }
    if (relativePath === "carousel" || relativePath.startsWith("carousel/")) {
      const sub = relativePath.slice("carousel".length);
      return `/carousel-storage${sub}`;
    }
    return `/storage-files/${relativePath}`;
  }

  urlPathToRelativePath(urlPath: string): string | null {
    const clean = decodeURIComponent(urlPath.split("?")[0] || "");
    if (clean.startsWith("/activities-storage/")) {
      return this.normalizeRelativePath(`activities/${clean.slice("/activities-storage/".length)}`);
    }
    if (clean.startsWith("/carousel-storage/")) {
      return this.normalizeRelativePath(`carousel/${clean.slice("/carousel-storage/".length)}`);
    }
    if (clean.startsWith("/storage-files/")) {
      return this.normalizeRelativePath(clean.slice("/storage-files/".length));
    }
    if (isR2Enabled()) {
      return this.normalizeRelativePath(clean);
    }
    return null;
  }

  async getVisibilityMap(): Promise<Record<string, VisibilityType>> {
    return cacheGetOrSet(VISIBILITY_CACHE_KEY, async () => {
      await this.ensureTable();
      const [rows] = await pool.query<any[]>(
        `SELECT relative_path, visibility FROM storage_access_rules`
      );
      const map: Record<string, VisibilityType> = {};
      for (const row of rows || []) {
        if (row.relative_path) {
          map[String(row.relative_path)] = row.visibility === "PRIVATE" ? "PRIVATE" : "PUBLIC";
        }
      }
      return map;
    });
  }

  resolveEffectiveVisibility(
    relativePath: string,
    rules: Record<string, VisibilityType>
  ): { direct: VisibilityType | null; effective: VisibilityType } {
    const direct = rules[relativePath] ?? null;
    if (direct) {
      return { direct, effective: direct };
    }
    const parts = relativePath.split("/").filter(Boolean);
    for (let i = parts.length - 1; i >= 1; i--) {
      const parent = parts.slice(0, i).join("/");
      if (rules[parent]) {
        return { direct: null, effective: rules[parent] };
      }
    }
    return { direct: null, effective: "PUBLIC" };
  }

  async listDirectory(rawPath?: string): Promise<{
    currentPath: string;
    breadcrumbs: { name: string; path: string }[];
    items: FileManagerItem[];
  }> {
    const relativePath = this.normalizeRelativePath(rawPath);
    const rules = await this.getVisibilityMap();
    const items: FileManagerItem[] = [];

    if (isR2Enabled()) {
      const prefix = relativePath ? `${relativePath}/` : "";
      const { folders, files } = await r2ListDirectory(prefix);

      if (!relativePath) {
        if (!folders.includes("activities")) folders.push("activities");
        if (!folders.includes("carousel")) folders.push("carousel");
      }

      for (const folderName of folders) {
        const itemRel = relativePath ? `${relativePath}/${folderName}` : folderName;
        const vis = this.resolveEffectiveVisibility(itemRel, rules);
        items.push({
          name: folderName,
          relativePath: itemRel,
          type: "directory",
          size: 0,
          modifiedAt: new Date().toISOString(),
          extension: "",
          isZip: false,
          isEditable: false,
          visibility: vis.direct,
          effectiveVisibility: vis.effective,
          publicPath: `${this.toPublicPath(itemRel).replace(/\/+$/, "")}/`,
        });
      }

      for (const file of files) {
        const itemRel = file.key;
        const ext = path.extname(file.name).toLowerCase();
        const vis = this.resolveEffectiveVisibility(itemRel, rules);
        items.push({
          name: file.name,
          relativePath: itemRel,
          type: "file",
          size: file.size,
          modifiedAt: file.lastModified.toISOString(),
          extension: ext,
          isZip: ext === ".zip",
          isEditable: EDITABLE_EXTENSIONS.has(ext) && file.size <= MAX_EDITABLE_BYTES,
          visibility: vis.direct,
          effectiveVisibility: vis.effective,
          publicPath: this.toPublicPath(itemRel),
        });
      }
    } else {
      await this.ensureStorageDirs();
      const { absolutePath } = this.resolveSafePath(relativePath);

      let stat;
      try {
        stat = await fs.stat(absolutePath);
      } catch {
        throw new NotFoundError("Directory not found");
      }
      if (!stat.isDirectory()) {
        throw new BadRequestError("Target path is not a directory");
      }

      const entries = await fs.readdir(absolutePath, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.name.startsWith(".")) continue;
        const itemRel = relativePath ? `${relativePath}/${entry.name}` : entry.name;
        const itemAbs = path.join(absolutePath, entry.name);
        try {
          const st = await fs.stat(itemAbs);
          const isDir = entry.isDirectory();
          const ext = isDir ? "" : path.extname(entry.name).toLowerCase();
          const vis = this.resolveEffectiveVisibility(itemRel, rules);
          items.push({
            name: entry.name,
            relativePath: itemRel,
            type: isDir ? "directory" : "file",
            size: isDir ? 0 : st.size,
            modifiedAt: st.mtime.toISOString(),
            extension: ext,
            isZip: !isDir && ext === ".zip",
            isEditable: !isDir && EDITABLE_EXTENSIONS.has(ext) && st.size <= MAX_EDITABLE_BYTES,
            visibility: vis.direct,
            effectiveVisibility: vis.effective,
            publicPath: this.toPublicPath(itemRel) + (isDir ? "/" : ""),
          });
        } catch {
          // Skip unreadable entries
        }
      }
    }

    items.sort((a, b) => {
      if (a.type !== b.type) return a.type === "directory" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    const parts = relativePath ? relativePath.split("/") : [];
    const breadcrumbs = [{ name: isR2Enabled() ? "r2-bucket" : "storage", path: "" }];
    parts.forEach((part, idx) => {
      breadcrumbs.push({
        name: part,
        path: parts.slice(0, idx + 1).join("/"),
      });
    });

    return { currentPath: relativePath, breadcrumbs, items };
  }

  async createDirectory(parentRelPath: string, folderName: string): Promise<string> {
    const cleanName = this.validateItemName(folderName);
    const relativePath = this.normalizeRelativePath(parentRelPath);
    const targetRel = relativePath ? `${relativePath}/${cleanName}` : cleanName;

    if (isR2Enabled()) {
      await r2PutObject(`${targetRel}/.keep`, "", "text/plain");
      return targetRel;
    }

    await this.ensureStorageDirs();
    const { absolutePath } = this.resolveSafePath(relativePath);
    await fs.mkdir(path.join(absolutePath, cleanName), { recursive: true });
    return targetRel;
  }

  async createFile(parentRelPath: string, fileName: string, content = ""): Promise<string> {
    const cleanName = this.validateItemName(fileName);
    const relativePath = this.normalizeRelativePath(parentRelPath);
    const targetRel = relativePath ? `${relativePath}/${cleanName}` : cleanName;

    if (isR2Enabled()) {
      const existing = await r2HeadObject(targetRel);
      if (existing) {
        throw new BadRequestError(`"${cleanName}" already exists`);
      }
      await r2PutObject(targetRel, content);
      return targetRel;
    }

    await this.ensureStorageDirs();
    const { absolutePath } = this.resolveSafePath(relativePath);
    const targetAbs = path.join(absolutePath, cleanName);
    if (fssync.existsSync(targetAbs)) {
      throw new BadRequestError(`"${cleanName}" already exists`);
    }
    await fs.writeFile(targetAbs, content, "utf8");
    await fs.chmod(targetAbs, 0o644).catch(() => {});
    return targetRel;
  }

  async saveUploadedFiles(
    targetDirRel: string,
    files: Express.Multer.File[]
  ): Promise<{ uploaded: string[] }> {
    const relativePath = this.normalizeRelativePath(targetDirRel);
    const uploaded: string[] = [];

    if (isR2Enabled()) {
      for (const file of files) {
        const safeName = this.validateItemName(path.basename(file.originalname));
        const destKey = relativePath ? `${relativePath}/${safeName}` : safeName;
        const stream = fssync.createReadStream(file.path);
        await r2PutObject(destKey, stream);
        await fs.unlink(file.path).catch(() => {});
        uploaded.push(destKey);
      }
      return { uploaded };
    }

    await this.ensureStorageDirs();
    const { absolutePath } = this.resolveSafePath(relativePath);
    await fs.mkdir(absolutePath, { recursive: true });

    for (const file of files) {
      const safeName = this.validateItemName(path.basename(file.originalname));
      const destAbs = path.join(absolutePath, safeName);
      await fs.copyFile(file.path, destAbs);
      await fs.unlink(file.path).catch(() => {});
      await fs.chmod(destAbs, 0o644).catch(() => {});
      uploaded.push(relativePath ? `${relativePath}/${safeName}` : safeName);
    }
    return { uploaded };
  }

  private async r2MovePrefixOrObject(srcRel: string, nextRel: string): Promise<void> {
    const head = await r2HeadObject(srcRel);
    if (head) {
      await r2CopyObject(srcRel, nextRel);
      await r2DeleteObject(srcRel);
      return;
    }
    const keys = await r2ListKeys(`${srcRel}/`);
    if (keys.length === 0) {
      throw new NotFoundError(`Source not found: ${srcRel}`);
    }
    for (const item of keys) {
      const destKey = `${nextRel}${item.key.slice(srcRel.length)}`;
      await r2CopyObject(item.key, destKey);
    }
    await r2DeletePrefix(`${srcRel}/`);
  }

  async moveItems(sourcePaths: string[], destinationDirRel: string): Promise<{ moved: string[] }> {
    const destDirRel = this.normalizeRelativePath(destinationDirRel);

    if (!isR2Enabled()) {
      await this.ensureStorageDirs();
      const { absolutePath: destDirAbs } = this.resolveSafePath(destDirRel);
      const destStat = await fs.stat(destDirAbs).catch(() => null);
      if (!destStat || !destStat.isDirectory()) {
        throw new BadRequestError("Destination folder does not exist");
      }
    }

    await this.ensureTable();
    const moved: string[] = [];

    for (const rawSrc of sourcePaths) {
      const srcRel = this.normalizeRelativePath(rawSrc);
      if (!srcRel) {
        throw new BadRequestError("Cannot move root storage directory");
      }
      if (destDirRel === srcRel || destDirRel.startsWith(`${srcRel}/`)) {
        throw new BadRequestError(`Cannot move "${srcRel}" inside itself`);
      }

      const baseName = path.posix.basename(srcRel);
      const nextRel = destDirRel ? `${destDirRel}/${baseName}` : baseName;
      if (srcRel === nextRel) continue;

      if (isR2Enabled()) {
        await this.r2MovePrefixOrObject(srcRel, nextRel);
      } else {
        const { absolutePath: srcAbs } = this.resolveSafePath(srcRel);
        if (!fssync.existsSync(srcAbs)) {
          throw new NotFoundError(`Source not found: ${srcRel}`);
        }
        const nextAbs = path.resolve(STORAGE_ROOT, nextRel);
        if (fssync.existsSync(nextAbs)) {
          throw new BadRequestError(`"${baseName}" already exists in destination`);
        }
        await fs.rename(srcAbs, nextAbs);
      }

      await pool.query(
        `UPDATE storage_access_rules
         SET relative_path = CONCAT(?, SUBSTRING(relative_path, ?))
         WHERE relative_path = ? OR relative_path LIKE ?`,
        [nextRel, srcRel.length + 1, srcRel, `${srcRel}/%`]
      );
      moved.push(nextRel);
    }

    await cacheInvalidate(VISIBILITY_CACHE_KEY);
    await this.syncVisibilityToR2();
    return { moved };
  }

  async zipItems(
    sourcePaths: string[],
    targetDirRel: string,
    archiveName: string
  ): Promise<{ zipPath: string; size: number }> {
    let cleanZip = this.validateItemName(archiveName);
    if (!cleanZip.toLowerCase().endsWith(".zip")) {
      cleanZip += ".zip";
    }

    const destDirRel = this.normalizeRelativePath(targetDirRel);
    const zipRel = destDirRel ? `${destDirRel}/${cleanZip}` : cleanZip;
    const zip = new AdmZip();

    if (isR2Enabled()) {
      for (const rawSrc of sourcePaths) {
        const srcRel = this.normalizeRelativePath(rawSrc);
        if (!srcRel) continue;
        const head = await r2HeadObject(srcRel);
        if (head) {
          const { buffer } = await r2GetObjectBuffer(srcRel);
          zip.addFile(path.posix.basename(srcRel), buffer);
        } else {
          const baseName = path.posix.basename(srcRel);
          const keys = await r2ListKeys(`${srcRel}/`);
          for (const item of keys) {
            if (item.key.endsWith("/.keep")) continue;
            const { buffer } = await r2GetObjectBuffer(item.key);
            const relInside = item.key.slice(srcRel.length + 1);
            if (relInside) zip.addFile(`${baseName}/${relInside}`, buffer);
          }
        }
      }
      const zipBuf = zip.toBuffer();
      await r2PutObject(zipRel, zipBuf, "application/zip");
      return { zipPath: zipRel, size: zipBuf.length };
    }

    await this.ensureStorageDirs();
    const { absolutePath: destDirAbs } = this.resolveSafePath(destDirRel);
    await fs.mkdir(destDirAbs, { recursive: true });
    const zipAbs = path.join(destDirAbs, cleanZip);

    for (const rawSrc of sourcePaths) {
      const { relativePath: srcRel, absolutePath: srcAbs } = this.resolveSafePath(rawSrc);
      if (!srcRel) continue;
      const st = await fs.stat(srcAbs).catch(() => null);
      if (!st) continue;
      const baseName = path.posix.basename(srcRel);
      if (st.isDirectory()) {
        zip.addLocalFolder(srcAbs, baseName);
      } else {
        zip.addLocalFile(srcAbs);
      }
    }

    zip.writeZip(zipAbs);
    await fs.chmod(zipAbs, 0o644).catch(() => {});
    const st = await fs.stat(zipAbs);
    return { zipPath: zipRel, size: st.size };
  }

  async renameItem(relPath: string, newName: string): Promise<string> {
    const cleanNew = this.validateItemName(newName);
    const relativePath = this.normalizeRelativePath(relPath);
    if (!relativePath) {
      throw new BadRequestError("Cannot rename root storage directory");
    }

    const parentRel = path.posix.dirname(relativePath);
    const nextRel = parentRel === "." ? cleanNew : `${parentRel}/${cleanNew}`;

    if (isR2Enabled()) {
      await this.r2MovePrefixOrObject(relativePath, nextRel);
    } else {
      const { absolutePath } = this.resolveSafePath(relativePath);
      const nextAbs = path.resolve(STORAGE_ROOT, nextRel);
      if (fssync.existsSync(nextAbs)) {
        throw new BadRequestError(`"${cleanNew}" already exists`);
      }
      await fs.rename(absolutePath, nextAbs);
    }

    await this.ensureTable();
    await pool.query(
      `UPDATE storage_access_rules
       SET relative_path = CONCAT(?, SUBSTRING(relative_path, ?))
       WHERE relative_path = ? OR relative_path LIKE ?`,
      [nextRel, relativePath.length + 1, relativePath, `${relativePath}/%`]
    );
    await cacheInvalidate(VISIBILITY_CACHE_KEY);
    await this.syncVisibilityToR2();

    return nextRel;
  }

  async deleteItem(relPath: string): Promise<void> {
    const relativePath = this.normalizeRelativePath(relPath);
    if (!relativePath) {
      throw new BadRequestError("Cannot delete root storage directory");
    }

    if (isR2Enabled()) {
      await r2DeleteObject(relativePath).catch(() => {});
      await r2DeletePrefix(`${relativePath}/`);
    } else {
      const { absolutePath } = this.resolveSafePath(relativePath);
      await fs.rm(absolutePath, { recursive: true, force: true });
    }

    await this.ensureTable();
    await pool.query(
      `DELETE FROM storage_access_rules WHERE relative_path = ? OR relative_path LIKE ?`,
      [relativePath, `${relativePath}/%`]
    );
    await cacheInvalidate(VISIBILITY_CACHE_KEY);
    await this.syncVisibilityToR2();
  }

  async unzipFile(
    relPath: string,
    options?: { targetFolder?: string; flattenSingleRoot?: boolean }
  ): Promise<{ extractedTo: string; fileCount: number }> {
    const relativePath = this.normalizeRelativePath(relPath);
    if (!relativePath || !relativePath.toLowerCase().endsWith(".zip")) {
      throw new BadRequestError("Only .zip files can be extracted");
    }

    let zip: AdmZip;
    if (isR2Enabled()) {
      const head = await r2HeadObject(relativePath);
      if (!head) throw new NotFoundError("ZIP file not found in R2");
      const { buffer } = await r2GetObjectBuffer(relativePath);
      zip = new AdmZip(buffer);
    } else {
      const { absolutePath } = this.resolveSafePath(relativePath);
      const st = await fs.stat(absolutePath).catch(() => null);
      if (!st || !st.isFile()) {
        throw new NotFoundError("ZIP file not found");
      }
      zip = new AdmZip(absolutePath);
    }

    const parentRel = path.posix.dirname(relativePath);
    const defaultName = path.basename(relativePath, path.extname(relativePath));
    const folderName = options?.targetFolder?.trim()
      ? this.validateItemName(options.targetFolder)
      : defaultName;

    const targetRel = parentRel === "." ? folderName : `${parentRel}/${folderName}`;
    const entries = zip.getEntries();

    let singleTopDir: string | null = null;
    if (options?.flattenSingleRoot !== false) {
      const topLevels = new Set<string>();
      for (const entry of entries) {
        const cleanEntry = entry.entryName.replace(/\\/g, "/").replace(/^\/+/, "");
        if (!cleanEntry || cleanEntry.startsWith("__MACOSX/")) continue;
        const firstPart = cleanEntry.split("/")[0];
        if (firstPart) topLevels.add(firstPart);
      }
      if (topLevels.size === 1) {
        const candidate = Array.from(topLevels)[0];
        const hasDirEntries = entries.some((e) =>
          e.entryName.replace(/\\/g, "/").startsWith(`${candidate}/`)
        );
        if (hasDirEntries) {
          singleTopDir = `${candidate}/`;
        }
      }
    }

    const filesToUpload: { key: string; data: Buffer }[] = [];
    const { absolutePath: targetAbs } = this.resolveSafePath(targetRel);
    if (!isR2Enabled()) {
      await fs.mkdir(targetAbs, { recursive: true });
    }

    let fileCount = 0;
    for (const entry of entries) {
      let entryName = entry.entryName.replace(/\\/g, "/").replace(/^\/+/, "");
      if (!entryName || entryName.startsWith("__MACOSX/")) continue;
      if (singleTopDir && entryName.startsWith(singleTopDir)) {
        entryName = entryName.slice(singleTopDir.length);
      }
      if (!entryName) continue;

      const destPath = path.resolve(targetAbs, entryName);
      if (destPath !== targetAbs && !destPath.startsWith(targetAbs + path.sep)) {
        throw new BadRequestError("Unsafe ZIP entry path detected");
      }

      if (entry.isDirectory) {
        if (!isR2Enabled()) {
          await fs.mkdir(destPath, { recursive: true });
        }
      } else {
        const data = entry.getData();
        if (isR2Enabled()) {
          const normalizedEntry = entryName.replace(/^\/+/, "");
          filesToUpload.push({ key: `${targetRel}/${normalizedEntry}`, data });
        } else {
          await fs.mkdir(path.dirname(destPath), { recursive: true });
          await fs.writeFile(destPath, data);
          await fs.chmod(destPath, 0o644).catch(() => {});
        }
        fileCount++;
      }
    }

    if (isR2Enabled() && filesToUpload.length > 0) {
      const BATCH_SIZE = 15;
      for (let i = 0; i < filesToUpload.length; i += BATCH_SIZE) {
        const batch = filesToUpload.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map((item) => r2PutObject(item.key, item.data)));
      }
    }

    return { extractedTo: targetRel, fileCount };
  }

  async readFileContent(relPath: string): Promise<{ content: string; size: number }> {
    const relativePath = this.normalizeRelativePath(relPath);
    const ext = path.extname(relativePath).toLowerCase();
    if (!EDITABLE_EXTENSIONS.has(ext)) {
      throw new BadRequestError("This file type cannot be edited as text");
    }

    if (isR2Enabled()) {
      const head = await r2HeadObject(relativePath);
      if (!head) throw new NotFoundError("File not found");
      if (head.size > MAX_EDITABLE_BYTES) {
        throw new BadRequestError("File exceeds 5 MB text editor limit");
      }
      const { buffer, size } = await r2GetObjectBuffer(relativePath);
      return { content: buffer.toString("utf8"), size };
    }

    const { absolutePath } = this.resolveSafePath(relativePath);
    const st = await fs.stat(absolutePath).catch(() => null);
    if (!st || !st.isFile()) {
      throw new NotFoundError("File not found");
    }
    if (st.size > MAX_EDITABLE_BYTES) {
      throw new BadRequestError("File exceeds 5 MB text editor limit");
    }
    const content = await fs.readFile(absolutePath, "utf8");
    return { content, size: st.size };
  }

  async writeFileContent(relPath: string, content: string): Promise<{ size: number }> {
    const relativePath = this.normalizeRelativePath(relPath);
    const ext = path.extname(relativePath).toLowerCase();
    if (!EDITABLE_EXTENSIONS.has(ext)) {
      throw new BadRequestError("This file type cannot be edited as text");
    }
    const byteLen = Buffer.byteLength(content, "utf8");
    if (byteLen > MAX_EDITABLE_BYTES) {
      throw new BadRequestError("Content exceeds 5 MB text editor limit");
    }

    if (isR2Enabled()) {
      await r2PutObject(relativePath, content);
      return { size: byteLen };
    }

    const { absolutePath } = this.resolveSafePath(relativePath);
    await fs.writeFile(absolutePath, content, "utf8");
    await fs.chmod(absolutePath, 0o644).catch(() => {});
    const st = await fs.stat(absolutePath);
    return { size: st.size };
  }

  async getDownloadData(relPath: string): Promise<
    | { mode: "local"; absolutePath: string }
    | { mode: "r2"; buffer: Buffer; contentType: string; fileName: string }
  > {
    const relativePath = this.normalizeRelativePath(relPath);
    if (isR2Enabled()) {
      const head = await r2HeadObject(relativePath);
      if (!head) throw new NotFoundError("File not found in R2");
      const { buffer, contentType } = await r2GetObjectBuffer(relativePath);
      return {
        mode: "r2",
        buffer,
        contentType,
        fileName: path.posix.basename(relativePath),
      };
    }
    const { absolutePath } = this.resolveSafePath(relativePath);
    return { mode: "local", absolutePath };
  }

  async setVisibility(relPath: string, visibility: VisibilityType): Promise<void> {
    const relativePath = this.normalizeRelativePath(relPath);
    if (!relativePath) {
      throw new BadRequestError("Cannot change visibility of root storage directory");
    }

    if (isR2Enabled()) {
      const head = await r2HeadObject(relativePath);
      const prefixItems = head ? [] : await r2ListKeys(`${relativePath}/`);
      const isDefaultDir = relativePath === "activities" || relativePath === "carousel";
      if (!head && prefixItems.length === 0 && !isDefaultDir) {
        throw new NotFoundError("Target file or folder not found in R2");
      }
    } else {
      const { absolutePath } = this.resolveSafePath(relativePath);
      if (!fssync.existsSync(absolutePath)) {
        throw new NotFoundError("Target file or folder not found");
      }
    }

    await this.ensureTable();
    await pool.query(
      `INSERT INTO storage_access_rules (relative_path, visibility)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE visibility = VALUES(visibility)`,
      [relativePath, visibility]
    );
    await cacheInvalidate(VISIBILITY_CACHE_KEY);
    await this.syncVisibilityToR2();
  }

  createSignedToken(relPath: string, expiresInSeconds: number): { token: string; expiresAt: string } {
    const relativePath = this.normalizeRelativePath(relPath);
    const ttl = Math.min(Math.max(60, expiresInSeconds), 30 * 24 * 3600);
    const exp = Math.floor(Date.now() / 1000) + ttl;
    const payload = Buffer.from(JSON.stringify({ p: relativePath, exp })).toString("base64url");
    const sig = crypto
      .createHmac("sha256", env.SERVER_PEPPER)
      .update(payload)
      .digest("base64url");
    return {
      token: `${payload}.${sig}`,
      expiresAt: new Date(exp * 1000).toISOString(),
    };
  }

  /**
   * Automatically attaches a signed access token to internal storage or R2 Worker URLs
   * for authenticated students so private activities load reliably inside iframes.
   */
  signPlayUrlIfInternal(rawUrl: string | null, expiresInSeconds = 4 * 3600): string | null {
    if (!rawUrl) return null;
    try {
      const parsed = new URL(rawUrl);
      let relPath = this.urlPathToRelativePath(parsed.pathname);

      // If R2_PUBLIC_BASE_URL matches the URL origin, sign its relative path
      if (!relPath && env.R2_PUBLIC_BASE_URL && rawUrl.startsWith(env.R2_PUBLIC_BASE_URL)) {
        relPath = this.normalizeRelativePath(parsed.pathname);
      }

      if (!relPath) return rawUrl;

      const parts = relPath.split("/").filter(Boolean);
      const signTarget =
        parts[0] === "activities" && parts.length >= 2
          ? `${parts[0]}/${parts[1]}`
          : relPath;

      const { token } = this.createSignedToken(signTarget, expiresInSeconds);
      parsed.searchParams.set("token", token);
      return parsed.toString();
    } catch {
      return rawUrl;
    }
  }

  verifySignedToken(token: string, targetRelativePath: string): boolean {
    try {
      const parts = token.split(".");
      if (parts.length !== 2) return false;
      const [payload, sig] = parts;
      const expectedSig = crypto
        .createHmac("sha256", env.SERVER_PEPPER)
        .update(payload)
        .digest("base64url");

      const sigBuf = Buffer.from(sig);
      const expBuf = Buffer.from(expectedSig);
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return false;
      }

      const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
        p?: string;
        exp?: number;
      };
      if (!decoded.p || !decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
        return false;
      }

      const normTarget = this.normalizeRelativePath(targetRelativePath);
      const normRule = this.normalizeRelativePath(decoded.p);
      return normTarget === normRule || normTarget.startsWith(`${normRule}/`);
    } catch {
      return false;
    }
  }

  async isActiveUserSessionToken(rawSessionToken?: string): Promise<boolean> {
    if (!rawSessionToken) return false;
    try {
      const hashedSid = hashToken(rawSessionToken);

      const [row] = await db
        .select({
          expiresAt: sessions.expires_at,
          revokedAt: sessions.revoked_at,
          isActive: users.is_active,
        })
        .from(sessions)
        .innerJoin(users, eq(sessions.user_id, users.id))
        .where(eq(sessions.id, hashedSid))
        .limit(1);

      if (!row || row.revokedAt || new Date() > row.expiresAt) return false;
      return Boolean(row.isActive);
    } catch {
      return false;
    }
  }

  async checkUrlAccess(
    urlPathWithQuery: string,
    sessionCookie?: string,
    refererUrl?: string,
    storageTokenCookie?: string
  ): Promise<{ allowed: boolean; reason?: string; matchedToken?: string }> {
    const relPath = this.urlPathToRelativePath(urlPathWithQuery);
    if (relPath === null) {
      return { allowed: true };
    }

    const rules = await this.getVisibilityMap();
    const { effective } = this.resolveEffectiveVisibility(relPath, rules);
    if (effective === "PUBLIC") {
      return { allowed: true };
    }

    const qIndex = urlPathWithQuery.indexOf("?");
    if (qIndex !== -1) {
      const params = new URLSearchParams(urlPathWithQuery.slice(qIndex + 1));
      const accessToken = params.get("token");
      if (accessToken && this.verifySignedToken(accessToken, relPath)) {
        return { allowed: true, matchedToken: accessToken };
      }
    }

    if (storageTokenCookie && this.verifySignedToken(storageTokenCookie, relPath)) {
      return { allowed: true };
    }

    if (refererUrl) {
      const refQIndex = refererUrl.indexOf("?");
      if (refQIndex !== -1) {
        const refParams = new URLSearchParams(refererUrl.slice(refQIndex + 1));
        const refToken = refParams.get("token");
        if (refToken && this.verifySignedToken(refToken, relPath)) {
          return { allowed: true, matchedToken: refToken };
        }
      }
    }

    if (await this.isActiveUserSessionToken(sessionCookie)) {
      return { allowed: true };
    }

    return { allowed: false, reason: "This file or folder is private" };
  }
}

export const fileManagerService = new FileManagerService();
