import { readFileWithAi } from "@/server/file-reader";
import { createRoute } from "@/server/route";
import { requests } from "@/server/schemas";

export const maxDuration = 60;

/** Fits a 3 MB file as base64 and stays below Vercel's 4.5 MB limit. */
const MAX_BODY_BYTES = 4_200_000;

export const POST = createRoute(requests.readFile, readFileWithAi, {
  maxBodyBytes: MAX_BODY_BYTES,
  tooLargeMessage: "That file is too large to read. Use one under 3 MB.",
});
