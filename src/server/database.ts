import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PublicError } from "./errors";

/** The part of Cloudflare D1 this app uses. */
export interface Statement {
  bind(...values: (string | number)[]): Statement;
  first<Row>(): Promise<Row | null>;
  run(): Promise<unknown>;
}

export interface Database {
  prepare(sql: string): Statement;
  /** Runs every statement, or none of them if one fails. */
  batch(statements: Statement[]): Promise<unknown>;
}

/** Null when the app runs without Cloudflare D1, so only guest mode works. */
function findDatabase(): Database | null {
  try {
    return (getCloudflareContext().env as { DB?: Database }).DB ?? null;
  } catch {
    return null;
  }
}

export function isDatabaseConfigured(): boolean {
  return findDatabase() !== null;
}

export function openDatabase(): Database {
  const database = findDatabase();
  if (!database) throw new PublicError(503, "Accounts aren't set up on this site. You can keep working as a guest.");
  return database;
}

/** Keeps database details in the server log, and tells the visitor what didn't work. */
export async function runQuery<Result>(query: Promise<Result>, problem: string): Promise<Result> {
  try {
    return await query;
  } catch (error) {
    console.error("Database error", { message: (error as Error).message });
    throw new PublicError(502, problem);
  }
}
