import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/read-file/route";
import { AI_FILE } from "@/lib/ai-file";
import { assignIds } from "@/lib/parse";
import { entrySchema, LIMITS } from "@/lib/types";
import { toDrafts } from "@/server/file-reader";
import { generateStructured } from "@/server/gemini";

vi.mock("@/server/gemini", () => ({ generateStructured: vi.fn() }));

const gemini = vi.mocked(generateStructured);
const record = { date: "2026-03-04", kind: "expense" as const, text: "Cafe, lunch", amount: 450, hours: null };

function upload(body: unknown): Promise<Response> {
  return POST(new Request("http://localhost:3000/api/read-file", { method: "POST", body: JSON.stringify(body) }));
}

beforeEach(() => {
  gemini.mockReset();
});

describe("toDrafts", () => {
  it.each([
    ["2026-03-04", "2026-03-04"],
    ["2026-03", "2026-03"],
    ["2026-02-30", null],
    ["2026-13", null],
    ["last spring", null],
    ["", null],
    [null, null],
  ])("turns the date %s into %s", (date, expected) => {
    expect(toDrafts([{ ...record, date }])[0].date).toBe(expected);
  });

  it("tidies text and drops records without any", () => {
    const drafts = toDrafts([
      { ...record, text: "  Cafe,\n lunch " },
      { ...record, text: " \n " },
    ]);
    expect(drafts.map((draft) => draft.text)).toEqual(["Cafe, lunch"]);
  });

  it("ignores the sign of an amount and drops negative hours", () => {
    expect(toDrafts([{ ...record, amount: -450, hours: -2 }])[0]).toMatchObject({ amount: 450, hours: null });
  });

  it("makes entries the other routes accept", () => {
    const [entry] = assignIds(toDrafts([{ ...record, text: "a".repeat(LIMITS.entryText + 50) }]), "receipt.jpg", []);
    expect(entrySchema.safeParse(entry).success).toBe(true);
  });
});

describe("POST /api/read-file", () => {
  it("returns the entries found in a file", async () => {
    gemini.mockResolvedValue({ records: [record, { ...record, date: "unclear" }] });
    const response = await upload({ mimeType: "image/jpeg", data: "QUJD" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ entries: [record, { ...record, date: null }], warnings: [] });
  });

  it("caps very long files and says so", async () => {
    gemini.mockResolvedValue({ records: Array.from({ length: AI_FILE.maxEntries + 5 }, () => record) });
    const result = await (await upload({ mimeType: "application/pdf", data: "QUJD" })).json();
    expect(result.entries).toHaveLength(AI_FILE.maxEntries);
    expect(result.warnings).toEqual([expect.stringContaining("split the file")]);
  });

  it("accepts a PDF of exactly 3 MB", async () => {
    gemini.mockResolvedValue({ records: [] });
    const data = Buffer.alloc(AI_FILE.maxBytes).toString("base64");
    expect((await upload({ mimeType: "application/pdf", data })).status).toBe(200);
  });

  it.each([
    ["a type that isn't allowed", { mimeType: "text/html", data: "QUJD" }, 400, "Only PDFs and photos"],
    ["data that isn't base64", { mimeType: "image/jpeg", data: "<script>" }, 400, "one piece"],
    ["an empty file", { mimeType: "image/jpeg", data: "" }, 400, "empty"],
    ["a file over 3 MB", { mimeType: "image/jpeg", data: "AAAA".repeat(1_000_001) }, 400, "too large"],
    ["a body over the limit", { mimeType: "image/jpeg", data: "AAAA".repeat(1_060_000) }, 413, "too large"],
  ])("rejects %s without calling Gemini", async (_, body, status, message) => {
    const response = await upload(body);
    expect(response.status).toBe(status);
    expect((await response.json()).error).toContain(message);
    expect(gemini).not.toHaveBeenCalled();
  });
});
