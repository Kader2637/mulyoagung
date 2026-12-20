import { NextResponse } from "next/server";
import {
  BlobAccessError,
  BlobStoreNotFoundError,
  BlobStoreSuspendedError,
  put,
} from "@vercel/blob";
import crypto from "crypto";
import { spawn } from "node:child_process";
import { requireRoleFeatureSession, requireStaffSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import sharp from "sharp";

export const runtime = "nodejs";

const IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);
const MAX_IMAGE_SIZE = 25 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const MAX_OUTPUT_IMAGE_SIZE = 4 * 1024 * 1024;
const MAX_OUTPUT_VIDEO_SIZE = 50 * 1024 * 1024;

class FfmpegUnavailableError extends Error {}
class FfmpegProcessingError extends Error {}
class InvalidImageError extends Error {}

async function convertImage(file: File) {
  const input = Buffer.from(await file.arrayBuffer());
  try {
    let output = await sharp(input, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toBuffer();

    if (output.byteLength > MAX_OUTPUT_IMAGE_SIZE) {
      output = await sharp(input, { limitInputPixels: 40_000_000 })
        .rotate()
        .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 68, effort: 5 })
        .toBuffer();
    }

    if (output.byteLength > MAX_OUTPUT_IMAGE_SIZE) {
      throw new InvalidImageError("Hasil WebP melebihi 4 MB");
    }
    return output;
  } catch (error) {
    if (error instanceof InvalidImageError) throw error;
    throw new InvalidImageError("Gambar tidak dapat diproses");
  }
}

async function convertVideo(file: File) {
  const input = Buffer.from(await file.arrayBuffer());
  return await new Promise<Buffer>((resolve, reject) => {
    let outputSize = 0;
    let settled = false;
    const outputChunks: Buffer[] = [];
    const fail = (error: Error) => {
      if (settled) return;
      settled = true;
      reject(error);
    };

    const ffmpeg = spawn(/* turbopackIgnore: true */
      process.env.FFMPEG_PATH || "ffmpeg",
      [
        "-y",
        "-i",
        "pipe:0",
        "-vf",
        "scale=w='min(1280,iw)':h='min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "28",
        "-an",
        "-movflags",
        "+frag_keyframe+empty_moov",
        "-pix_fmt",
        "yuv420p",
        "-threads",
        "2",
        "-f",
        "mp4",
        "pipe:1",
      ],
      { stdio: ["pipe", "pipe", "ignore"] }
    );

    ffmpeg.stdin.on("error", (error: NodeJS.ErrnoException) => {
      if (error.code !== "EPIPE") fail(error);
    });
    ffmpeg.stdout.on("data", (chunk: Buffer) => {
      if (settled) return;
      outputSize += chunk.byteLength;
      if (outputSize > MAX_OUTPUT_VIDEO_SIZE) {
        ffmpeg.kill("SIGKILL");
        fail(new FfmpegProcessingError("Video hasil kompresi melebihi 50 MB"));
        return;
      }
      outputChunks.push(chunk);
    });
    ffmpeg.once("error", (error: NodeJS.ErrnoException) => {
      fail(
        error.code === "ENOENT"
          ? new FfmpegUnavailableError("FFmpeg tidak ditemukan")
          : error
      );
    });
    ffmpeg.once("close", (code) => {
      if (settled) return;
      if (code !== 0) {
        fail(new FfmpegProcessingError("FFmpeg gagal memproses video"));
        return;
      }
      settled = true;
      resolve(Buffer.concat(outputChunks));
    });
    ffmpeg.stdin.end(input);
  });
}

export async function POST(request: Request) {
  try {
    const isComplaintEvidence =
      request.headers.get("x-upload-purpose") === "complaint-evidence";
    const session =
      (await requireStaffSession()) ||
      (await requireRoleFeatureSession("umkm-profile", ["UMKM"]));
    if (!session && !isComplaintEvidence) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (isComplaintEvidence) {
      const limit = checkRateLimit(
        `complaint-upload:${getClientIp(request)}`,
        5,
        10 * 60 * 1000
      );
      if (!limit.allowed) {
        return NextResponse.json(
          {
            error: `Batas unggah bukti pengaduan tercapai. Coba lagi dalam ${limit.resetInSeconds} detik.`,
          },
          { status: 429 }
        );
      }
    }

    const hasReadWriteToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
    const hasOidcCredentials = Boolean(
      process.env.VERCEL_OIDC_TOKEN?.trim() && process.env.BLOB_STORE_ID?.trim()
    );
    if (!hasReadWriteToken && !hasOidcCredentials) {
      return NextResponse.json(
        {
          error:
            "Token penyimpanan belum dikonfigurasi. Tambahkan BLOB_READ_WRITE_TOKEN dari Vercel Blob ke environment aplikasi, lalu restart atau deploy ulang.",
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Berkas media tidak ditemukan" },
        { status: 400 }
      );
    }

    const isImage = IMAGE_TYPES.has(file.type);
    const isVideo = VIDEO_TYPES.has(file.type);
    if (isComplaintEvidence && !isImage) {
      return NextResponse.json(
        { error: "Bukti pengaduan harus berupa gambar JPG, PNG, atau WEBP" },
        { status: 400 }
      );
    }
    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: "Format file harus JPG, PNG, WEBP, MP4, atau WEBM" },
        { status: 400 }
      );
    }

    if (isImage && file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json(
        { error: "Ukuran gambar sebelum kompresi maksimal 25 MB" },
        { status: 400 }
      );
    }
    if (isVideo && file.size > MAX_VIDEO_SIZE) {
      return NextResponse.json(
        { error: "Ukuran video sebelum kompresi maksimal 50 MB" },
        { status: 400 }
      );
    }

    const data = isImage ? await convertImage(file) : await convertVideo(file);
    const extension = isImage ? ".webp" : ".mp4";
    const contentType = isImage ? "image/webp" : "video/mp4";
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${extension}`;
    const blob = await put(`uploads/${filename}`, data, {
      access: "public",
      contentType,
    });

    return NextResponse.json({
      url: blob.url,
      filename,
      originalSize: file.size,
      size: data.byteLength,
      contentType,
    });
  } catch (error) {
    if (error instanceof InvalidImageError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof FfmpegUnavailableError) {
      return NextResponse.json(
        { error: "FFmpeg belum terpasang. Pasang FFmpeg di server Hostinger VPS." },
        { status: 503 }
      );
    }
    if (error instanceof FfmpegProcessingError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof BlobAccessError) {
      console.error("Vercel Blob rejected the upload token:", error);
      return NextResponse.json(
        {
          error:
            "Token Vercel Blob ditolak. Pastikan token masih aktif dan memiliki izin tulis pada store yang benar.",
        },
        { status: 502 }
      );
    }
    if (error instanceof BlobStoreNotFoundError) {
      console.error("Vercel Blob store was not found:", error);
      return NextResponse.json(
        { error: "Vercel Blob store tidak ditemukan. Periksa token dan store tujuan." },
        { status: 502 }
      );
    }
    if (error instanceof BlobStoreSuspendedError) {
      console.error("Vercel Blob store is suspended:", error);
      return NextResponse.json(
        { error: "Vercel Blob store sedang ditangguhkan. Periksa status store di Vercel." },
        { status: 503 }
      );
    }
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        error:
          "Unggahan gagal disimpan ke Vercel Blob. Periksa BLOB_READ_WRITE_TOKEN, izin tulis, dan koneksi server.",
      },
      { status: 500 }
    );
  }
}
