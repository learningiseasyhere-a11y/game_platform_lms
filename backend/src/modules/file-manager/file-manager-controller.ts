import { Request, Response, NextFunction } from "express";
import fs from "fs/promises";
import { z } from "zod";
import { env } from "../../core/config/env";
import { isR2Enabled, r2HeadObject } from "../../core/storage/r2-client";
import { BadRequestError } from "../../core/errors/app-error";
import { fileManagerService } from "./file-manager-service";

const mkdirSchema = z.object({
  path: z.string().optional().default(""),
  name: z.string().min(1).max(150),
});

const mkfileSchema = z.object({
  path: z.string().optional().default(""),
  name: z.string().min(1).max(150),
  content: z.string().optional().default(""),
});

const moveSchema = z.object({
  paths: z.array(z.string().min(1)).min(1),
  destinationDir: z.string().optional().default(""),
});

const zipSchema = z.object({
  paths: z.array(z.string().min(1)).min(1),
  targetDir: z.string().optional().default(""),
  archiveName: z.string().min(1).max(150),
});

const renameSchema = z.object({
  path: z.string().min(1),
  newName: z.string().min(1).max(150),
});

const unzipSchema = z.object({
  path: z.string().min(1),
  targetFolder: z.string().max(150).optional(),
  flattenSingleRoot: z.boolean().optional().default(true),
});

const saveContentSchema = z.object({
  path: z.string().min(1),
  content: z.string(),
});

const visibilitySchema = z.object({
  path: z.string().min(1),
  visibility: z.enum(["PUBLIC", "PRIVATE"]),
});

const signedLinkSchema = z.object({
  path: z.string().min(1),
  expiresInSeconds: z.coerce.number().int().min(60).max(2592000).default(86400),
});

export class FileManagerController {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pathParam = typeof req.query.path === "string" ? req.query.path : "";
      const data = await fileManagerService.listDirectory(pathParam);
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  async upload(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const targetPath = typeof req.body?.path === "string" ? req.body.path : "";
      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        throw new BadRequestError("No files uploaded");
      }
      const result = await fileManagerService.saveUploadedFiles(targetPath, files);
      res.status(201).json({
        success: true,
        message: `${result.uploaded.length} file(s) uploaded successfully`,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async mkdir(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = mkdirSchema.parse(req.body);
      const createdPath = await fileManagerService.createDirectory(parsed.path, parsed.name);
      res.status(201).json({
        success: true,
        message: "Folder created",
        data: { path: createdPath },
      });
    } catch (err) {
      next(err);
    }
  }

  async mkfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = mkfileSchema.parse(req.body);
      const createdPath = await fileManagerService.createFile(
        parsed.path,
        parsed.name,
        parsed.content
      );
      res.status(201).json({
        success: true,
        message: "File created",
        data: { path: createdPath },
      });
    } catch (err) {
      next(err);
    }
  }

  async move(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = moveSchema.parse(req.body);
      const result = await fileManagerService.moveItems(parsed.paths, parsed.destinationDir);
      res.status(200).json({
        success: true,
        message: `Moved ${result.moved.length} item(s)`,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async zip(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = zipSchema.parse(req.body);
      const result = await fileManagerService.zipItems(
        parsed.paths,
        parsed.targetDir,
        parsed.archiveName
      );
      res.status(201).json({
        success: true,
        message: `Created ${result.zipPath}`,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async rename(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = renameSchema.parse(req.body);
      const nextPath = await fileManagerService.renameItem(parsed.path, parsed.newName);
      res.status(200).json({
        success: true,
        message: "Renamed successfully",
        data: { path: nextPath },
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pathParam =
        typeof req.query.path === "string"
          ? req.query.path
          : typeof req.body?.path === "string"
            ? req.body.path
            : "";
      await fileManagerService.deleteItem(pathParam);
      res.status(200).json({
        success: true,
        message: "Deleted successfully",
      });
    } catch (err) {
      next(err);
    }
  }

  async unzip(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = unzipSchema.parse(req.body);
      const result = await fileManagerService.unzipFile(parsed.path, {
        targetFolder: parsed.targetFolder,
        flattenSingleRoot: parsed.flattenSingleRoot,
      });
      res.status(200).json({
        success: true,
        message: `Extracted ${result.fileCount} files to ${result.extractedTo}`,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async getContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pathParam = typeof req.query.path === "string" ? req.query.path : "";
      const result = await fileManagerService.readFileContent(pathParam);
      res.status(200).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  async saveContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = saveContentSchema.parse(req.body);
      const result = await fileManagerService.writeFileContent(parsed.path, parsed.content);
      res.status(200).json({
        success: true,
        message: "File saved successfully",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async download(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pathParam = typeof req.query.path === "string" ? req.query.path : "";
      const data = await fileManagerService.getDownloadData(pathParam);
      if (data.mode === "r2") {
        res.setHeader("Content-Type", data.contentType);
        res.setHeader("Content-Disposition", `attachment; filename="${data.fileName}"`);
        res.send(data.buffer);
        return;
      }
      res.download(data.absolutePath);
    } catch (err) {
      next(err);
    }
  }

  async setVisibility(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = visibilitySchema.parse(req.body);
      await fileManagerService.setVisibility(parsed.path, parsed.visibility);
      res.status(200).json({
        success: true,
        message: `Visibility updated to ${parsed.visibility}`,
        data: parsed,
      });
    } catch (err) {
      next(err);
    }
  }

  async createSignedLink(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = signedLinkSchema.parse(req.body);
      const relativePath = fileManagerService.normalizeRelativePath(parsed.path);
      let isDir = false;
      if (isR2Enabled()) {
        const head = await r2HeadObject(relativePath);
        isDir = !head;
      } else {
        const { absolutePath } = fileManagerService.resolveSafePath(relativePath);
        const st = await fs.stat(absolutePath).catch(() => null);
        isDir = Boolean(st?.isDirectory());
      }
      const { token, expiresAt } = fileManagerService.createSignedToken(
        relativePath,
        parsed.expiresInSeconds
      );
      let publicPath = fileManagerService.toPublicPath(relativePath);
      if (isDir && !publicPath.endsWith("/")) {
        publicPath += "/";
      }
      res.status(200).json({
        success: true,
        data: {
          signedPath: `${publicPath}?token=${encodeURIComponent(token)}`,
          expiresAt,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Internal Nginx auth_request endpoint to enforce Public vs Private storage rules.
   */
  async checkAccess(req: Request, res: Response): Promise<void> {
    try {
      const originalUri =
        (typeof req.headers["x-original-uri"] === "string" ? req.headers["x-original-uri"] : "") ||
        (typeof req.query.uri === "string" ? req.query.uri : "");
      const sessionCookie = req.cookies?.[env.SESSION_COOKIE_NAME] as string | undefined;
      const storageTokenCookie = req.cookies?.lms_storage_token as string | undefined;
      const refererUrl = typeof req.headers.referer === "string" ? req.headers.referer : undefined;
      const result = await fileManagerService.checkUrlAccess(
        originalUri,
        sessionCookie,
        refererUrl,
        storageTokenCookie
      );
      if (result.allowed) {
        if (result.matchedToken) {
          res.setHeader(
            "X-Storage-Cookie",
            `lms_storage_token=${encodeURIComponent(result.matchedToken)}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=86400`
          );
        }
        res.status(200).end();
        return;
      }
      res.status(403).json({
        success: false,
        error: { code: "FORBIDDEN", message: result.reason || "Private file" },
      });
    } catch {
      res.status(403).end();
    }
  }
}

export const fileManagerController = new FileManagerController();
