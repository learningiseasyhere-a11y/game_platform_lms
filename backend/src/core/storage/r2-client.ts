import {
  S3Client,
  ListObjectsV2Command,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  CopyObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import dns from "dns";
import path from "path";
import { Readable } from "stream";
import { env } from "../config/env";

// Force IPv4 first so R2 API tokens with IPv4-only Client IP Filtering don't fail over VPS IPv6
dns.setDefaultResultOrder("ipv4first");

let client: S3Client | null = null;

export function isR2Enabled(): boolean {
  return Boolean(
    env.R2_ENABLED &&
      env.R2_ACCOUNT_ID &&
      env.R2_ACCESS_KEY_ID &&
      env.R2_SECRET_ACCESS_KEY &&
      env.R2_BUCKET_NAME
  );
}

export function getR2Client(): S3Client {
  if (!isR2Enabled()) {
    throw new Error("Cloudflare R2 is not enabled or missing credentials");
  }
  if (!client) {
    client = new S3Client({
      region: "auto",
      endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      },
    });
  }
  return client;
}

const MIME_MAP: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".cjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".zip": "application/zip",
  ".pdf": "application/pdf",
};

export function guessContentType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_MAP[ext] || "application/octet-stream";
}

export async function r2PutObject(
  key: string,
  body: Buffer | Uint8Array | Readable | string,
  contentType?: string
): Promise<void> {
  const s3 = getR2Client();
  await s3.send(
    new PutObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: contentType || guessContentType(key),
    })
  );
}

export async function r2GetObjectBuffer(key: string): Promise<{ buffer: Buffer; contentType: string; size: number }> {
  const s3 = getR2Client();
  const res = await s3.send(
    new GetObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
    })
  );
  const chunks: Buffer[] = [];
  for await (const chunk of res.Body as AsyncIterable<Uint8Array>) {
    chunks.push(Buffer.from(chunk));
  }
  const buffer = Buffer.concat(chunks);
  return {
    buffer,
    contentType: res.ContentType || guessContentType(key),
    size: res.ContentLength ?? buffer.length,
  };
}

export async function r2HeadObject(key: string): Promise<{ size: number; lastModified: Date } | null> {
  const s3 = getR2Client();
  try {
    const res = await s3.send(
      new HeadObjectCommand({
        Bucket: env.R2_BUCKET_NAME,
        Key: key,
      })
    );
    return {
      size: res.ContentLength ?? 0,
      lastModified: res.LastModified ?? new Date(),
    };
  } catch {
    return null;
  }
}

export async function r2ListKeys(prefix: string): Promise<{ key: string; size: number; lastModified: Date }[]> {
  const s3 = getR2Client();
  const out: { key: string; size: number; lastModified: Date }[] = [];
  let continuationToken: string | undefined;

  do {
    const res = await s3.send(
      new ListObjectsV2Command({
        Bucket: env.R2_BUCKET_NAME,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      })
    );
    for (const obj of res.Contents || []) {
      if (obj.Key) {
        out.push({
          key: obj.Key,
          size: obj.Size ?? 0,
          lastModified: obj.LastModified ?? new Date(),
        });
      }
    }
    continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (continuationToken);

  return out;
}

export async function r2ListDirectory(prefix: string) {
  const s3 = getR2Client();
  const folders = new Set<string>();
  const files: { key: string; name: string; size: number; lastModified: Date }[] = [];
  let continuationToken: string | undefined;

  do {
    const res = await s3.send(
      new ListObjectsV2Command({
        Bucket: env.R2_BUCKET_NAME,
        Prefix: prefix,
        Delimiter: "/",
        ContinuationToken: continuationToken,
      })
    );
    for (const cp of res.CommonPrefixes || []) {
      if (cp.Prefix) {
        const clean = cp.Prefix.replace(/\/$/, "");
        const name = clean.split("/").pop() || "";
        if (name && !name.startsWith(".")) folders.add(name);
      }
    }
    for (const obj of res.Contents || []) {
      if (!obj.Key || obj.Key === prefix || obj.Key.endsWith("/.keep")) continue;
      const name = obj.Key.slice(prefix.length);
      if (!name || name.startsWith(".") || name.includes("/")) continue;
      files.push({
        key: obj.Key,
        name,
        size: obj.Size ?? 0,
        lastModified: obj.LastModified ?? new Date(),
      });
    }
    continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (continuationToken);

  return { folders: Array.from(folders), files };
}

export async function r2CopyObject(sourceKey: string, destKey: string): Promise<void> {
  const s3 = getR2Client();
  const encodedSource = `${env.R2_BUCKET_NAME}/${sourceKey.split("/").map(encodeURIComponent).join("/")}`;
  await s3.send(
    new CopyObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      CopySource: encodedSource,
      Key: destKey,
    })
  );
}

export async function r2DeleteObject(key: string): Promise<void> {
  const s3 = getR2Client();
  await s3.send(
    new DeleteObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
    })
  );
}

export async function r2DeletePrefix(prefix: string): Promise<void> {
  const items = await r2ListKeys(prefix);
  if (items.length === 0) return;
  const s3 = getR2Client();
  for (let i = 0; i < items.length; i += 1000) {
    const batch = items.slice(i, i + 1000).map((it) => ({ Key: it.key }));
    await s3.send(
      new DeleteObjectsCommand({
        Bucket: env.R2_BUCKET_NAME,
        Delete: { Objects: batch },
      })
    );
  }
}
