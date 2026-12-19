import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { PublicError } from "./errors";

/** The publishable key only opens what the row rules in supabase/schema.sql allow. */
function readConfig(): { url: string; key: string } | null {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  return url && key ? { url, key } : null;
}

function requireConfig(): { url: string; key: string } {
  const config = readConfig();
  if (!config) throw new PublicError(503, "Accounts aren't set up on this site. You can keep working as a guest.");
  return config;
}

export function isDatabaseConfigured(): boolean {
  return readConfig() !== null;
}

/**
 * Acts as the signed-in visitor. The session lives in cookies that page scripts can't read.
 * Create a new client for every request, so sessions can never mix.
 */
export async function createVisitorDatabase(): Promise<SupabaseClient> {
  const { url, key } = requireConfig();
  const store = await cookies();
  return createServerClient(url, key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (updated) => updated.forEach(({ name, value, options }) => store.set(name, value, options)),
    },
  });
}

/** Acts as an anonymous visitor, for pages that anyone may open. */
export function createPublicDatabase(): SupabaseClient {
  const { url, key } = requireConfig();
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
