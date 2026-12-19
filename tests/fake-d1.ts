import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { Database, Statement } from "@/server/database";

/** Runs the app's real SQL in memory, behind the same methods as Cloudflare D1. */
export function createFakeD1(): Database & { count: (table: string) => number } {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync("migrations/0001_accounts.sql", "utf8"));

  const prepare = (sql: string, values: (string | number)[] = []): Statement => ({
    bind: (...next) => prepare(sql, next),
    first: async <Row>() => (sqlite.prepare(sql).get(...values) as Row | undefined) ?? null,
    run: async () => sqlite.prepare(sql).run(...values),
  });

  return {
    prepare: (sql) => prepare(sql),
    batch: async (statements) => {
      sqlite.exec("begin");
      try {
        for (const statement of statements) await statement.run();
        sqlite.exec("commit");
      } catch (error) {
        sqlite.exec("rollback");
        throw error;
      }
    },
    count: (table) => Number(sqlite.prepare(`select count(*) as total from ${table}`).get()?.total),
  };
}
