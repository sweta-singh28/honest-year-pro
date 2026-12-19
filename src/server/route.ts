import type { z } from "zod";
import { PublicError } from "./errors";
import { isRateLimited, type Allowance } from "./rate-limit";

interface RouteOptions {
  maxBodyBytes: number;
  tooLargeMessage: string;
  allowance: Allowance;
}

/** Each group is counted on its own, so saving a year never uses up the AI's share. A room of people can share one address. */
export const ALLOWANCES = {
  ai: { group: "ai", perMinute: 40 },
  storage: { group: "storage", perMinute: 60 },
  signIn: { group: "sign-in", perMinute: 10 },
} as const satisfies Record<string, Allowance>;

const DEFAULT_OPTIONS: RouteOptions = {
  maxBodyBytes: 1_500_000,
  tooLargeMessage: "That's too much data for one go. Exclude some entries and try again.",
  allowance: ALLOWANCES.ai,
};

/** Blocks other websites from acting for a visitor or spending this server's Gemini quota. */
function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && URL.parse(origin)?.host !== host) {
    throw new PublicError(403, "Requests from other websites aren't allowed.");
  }
}

function assertWithinRateLimit(request: Request, allowance: Allowance): void {
  // Cloudflare sets its own header, which visitors can't fake.
  const clientId =
    request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (isRateLimited(clientId, allowance)) {
    throw new PublicError(429, "That's a lot of requests. Wait a minute, then try again.");
  }
}

async function readJson(request: Request, { maxBodyBytes, tooLargeMessage }: RouteOptions): Promise<unknown> {
  const body = await request.text();
  if (Buffer.byteLength(body) > maxBodyBytes) {
    throw new PublicError(413, tooLargeMessage);
  }
  try {
    return JSON.parse(body);
  } catch {
    throw new PublicError(400, "The request wasn't valid JSON.");
  }
}

/** Runs the shared checks and turns every outcome into JSON. Answers are personal, so they're never cached. */
async function respond<Result>(
  request: Request,
  { allowance }: RouteOptions,
  run: () => Promise<Result>,
): Promise<Response> {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    assertSameOrigin(request);
    assertWithinRateLimit(request, allowance);
    return Response.json(await run(), { headers });
  } catch (error) {
    if (error instanceof PublicError) {
      return Response.json({ error: error.message }, { status: error.status, headers });
    }
    console.error("Unexpected route error", { name: (error as Error)?.name });
    return Response.json({ error: "Something went wrong on our side. Please try again." }, { status: 500, headers });
  }
}

/** A route that takes JSON. The handler only runs when the body matches the schema. */
export function createRoute<Schema extends z.ZodType, Result>(
  schema: Schema,
  run: (input: z.infer<Schema>) => Promise<Result>,
  overrides: Partial<RouteOptions> = {},
): (request: Request) => Promise<Response> {
  const options = { ...DEFAULT_OPTIONS, ...overrides };
  return (request) =>
    respond(request, options, async () => {
      const input = schema.safeParse(await readJson(request, options));
      if (!input.success) {
        throw new PublicError(400, input.error.issues[0]?.message ?? "The request wasn't valid.");
      }
      return run(input.data);
    });
}

/** A route that needs nothing from the visitor except who they are. */
export function createAction<Result>(
  run: () => Promise<Result>,
  overrides: Partial<RouteOptions> = {},
): (request: Request) => Promise<Response> {
  const options = { ...DEFAULT_OPTIONS, ...overrides };
  return (request) => respond(request, options, run);
}
