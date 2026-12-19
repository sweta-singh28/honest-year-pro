import { AI_FILE, type AiFile } from "@/lib/ai-file";
import type { ParseOutcome } from "@/lib/parse";
import { callApi } from "./use-request";

const MAX_PHOTO_SIDE = 1600;
const JPEG_QUALITY = 0.85;

/** Phone photos are far larger than Gemini needs to read them, so a smaller JPEG is sent instead. */
async function shrinkPhoto(photo: File): Promise<Blob> {
  const bitmap = await createImageBitmap(photo).catch(() => {
    throw new Error("This photo couldn't be opened. Save it as a JPEG and try again.");
  });
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const context = canvas.getContext("2d");
  if (context) {
    // JPEG has no transparency, so clear areas of a PNG would turn black.
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  }
  bitmap.close();

  const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  if (!context || !jpeg) throw new Error("This photo couldn't be prepared. Try a smaller one.");
  return jpeg;
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    // The result is "data:image/jpeg;base64,..." and only the part after the comma is the file.
    reader.onload = () => resolve((reader.result as string).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("This file couldn't be opened. Please try again."));
    reader.readAsDataURL(blob);
  });
}

async function prepare(file: File, isPdf: boolean): Promise<AiFile> {
  if (!isPdf) return { mimeType: "image/jpeg", data: await toBase64(await shrinkPhoto(file)) };
  if (file.size > AI_FILE.maxBytes) {
    throw new Error("This PDF is over 3 MB. Split it into smaller files and try again.");
  }
  return { mimeType: "application/pdf", data: await toBase64(file) };
}

/** Sends a PDF or photo to Gemini and returns the dated entries it found. */
export async function readWithAi(file: File, isPdf: boolean): Promise<ParseOutcome> {
  return callApi<ParseOutcome>("POST", "/api/read-file", await prepare(file, isPdf));
}
