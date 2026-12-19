import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const generateContent = vi.hoisted(() => vi.fn());

vi.mock("@google/genai", () => ({
  ThinkingLevel: { LOW: "LOW" },
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

import { generateStructured, type PromptParts } from "@/server/gemini";

const schema = z.object({ answer: z.string() });
const good = { text: JSON.stringify({ answer: "March" }) };

/** Runs a request without waiting for the real pauses between attempts. */
async function run(parts: PromptParts = { system: "s", prompt: "p" }) {
  const result = generateStructured(parts, schema).catch((error: unknown) => error);
  await vi.runAllTimersAsync();
  return result;
}

const modelsTried = () => generateContent.mock.calls.map(([request]) => request.model);

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.stubEnv("GEMINI_MODEL", "main");
  vi.stubEnv("GEMINI_FALLBACK_MODEL", "backup");
  generateContent.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("generateStructured", () => {
  it("turns to the fallback model as soon as the main model fails", async () => {
    generateContent.mockRejectedValueOnce(new Error("busy")).mockResolvedValueOnce(good);
    expect(await run()).toEqual({ answer: "March" });
    expect(modelsTried()).toEqual(["main", "backup"]);
  });

  it("goes back to the main model when the fallback model fails too", async () => {
    generateContent
      .mockResolvedValueOnce({ text: "not json" })
      .mockResolvedValueOnce({ text: '{"wrong":1}' })
      .mockResolvedValueOnce(good);
    expect(await run()).toEqual({ answer: "March" });
    expect(modelsTried()).toEqual(["main", "backup", "main"]);
  });

  it("sends an attached file with the prompt, including on a retry", async () => {
    generateContent.mockRejectedValueOnce(new Error("busy")).mockResolvedValueOnce(good);
    await run({ system: "s", prompt: "p", file: { mimeType: "application/pdf", data: "QUJD" } });
    const sent = [{ inlineData: { mimeType: "application/pdf", data: "QUJD" } }, { text: "p" }];
    expect(generateContent.mock.calls.map(([request]) => request.contents)).toEqual([sent, sent]);
  });

  it("gives a friendly error after three failures", async () => {
    generateContent.mockRejectedValue(new Error("busy"));
    expect(await run()).toMatchObject({ status: 502 });
    expect(generateContent).toHaveBeenCalledTimes(3);
  });

  it("says the key is missing without calling Gemini", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.resetModules();
    const fresh = await import("@/server/gemini");
    const error = await fresh.generateStructured({ system: "s", prompt: "p" }, schema).catch((e: unknown) => e);
    expect(error).toMatchObject({ status: 503 });
    expect(generateContent).not.toHaveBeenCalled();
  });
});
