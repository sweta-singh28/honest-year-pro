/** Rules for files Gemini reads, shared by the browser (to prepare them) and the server (to reject the rest). */
export const AI_FILE = {
  /** Photos of every type are converted to JPEG before they are sent. */
  mimeTypes: ["application/pdf", "image/jpeg"],
  /** Base64 adds a third, which keeps the request under the 4.5 MB that Vercel accepts. */
  maxBytes: 3_000_000,
  /** Copying out more than this can take longer than one request is allowed. */
  maxEntries: 100,
} as const;

export interface AiFile {
  mimeType: (typeof AI_FILE.mimeTypes)[number];
  /** The file's bytes as base64. */
  data: string;
}
