import { z } from "zod";
import type { PublicStory } from "@/lib/account";
import {
  entrySchema,
  insightSchema,
  LIMITS,
  profileSchema,
  QUARTERS,
  STRENGTHS,
} from "@/lib/types";
import type { YearState } from "@/state/year-state";

const prose = z.string().max(5000);
const line = z.string().max(1000);
const ids = z.array(z.string().max(10)).max(LIMITS.entries);

const answerSchema = z.object({
  answer: prose,
  points: z.array(z.object({ claim: prose, evidenceIds: ids })).max(50),
  unsupported: z.array(prose).max(50),
  strength: z.enum(STRENGTHS),
  strengthReason: line,
  missing: prose,
});

const goalSchema = z.object({
  id: z.string().max(40),
  title: line,
  why: prose,
  insightIds: ids,
  firstStep: line,
  isFirstStepDone: z.boolean(),
  weeklyHours: z.number().min(0).max(168),
  quarter: z.enum(QUARTERS),
  measure: line,
  risk: prose,
});

const storySchema = z.object({
  title: line,
  opening: prose,
  chapters: z.array(z.object({ heading: line, body: prose, evidenceIds: ids })).max(30),
  closing: prose,
});

/** What other people may see. Anything not listed here is dropped, including entry IDs. */
export const publicStorySchema: z.ZodType<PublicStory["story"]> = z.object({
  title: line,
  opening: prose,
  chapters: z.array(z.object({ heading: line, body: prose })).max(30),
  closing: prose,
});

/** A whole year as it is stored. Hidden entries must stay in the browser, so they are refused. */
export const yearStateSchema: z.ZodType<YearState> = z.object({
  profile: profileSchema,
  entries: z
    .array(entrySchema)
    .max(LIMITS.entries * 2)
    .refine((list) => list.every((entry) => entry.visibility !== "excluded"), "Hidden entries can't be saved."),
  privateTerms: prose,
  analysis: z
    .object({ headline: prose, insights: z.array(insightSchema).max(50), gaps: z.array(prose).max(50) })
    .nullable(),
  isAnalysisStale: z.boolean(),
  turns: z.array(z.object({ question: line, answer: answerSchema })).max(200),
  challengeReplies: z.record(
    z.string().max(10),
    z.object({ verdict: z.enum(["upheld", "revised", "withdrawn"]), reply: prose }),
  ),
  plan: z
    .object({
      id: z.string().max(40),
      summary: prose,
      hoursPerWeek: z.number().min(0).max(168).nullable(),
      goals: z.array(goalSchema).max(50),
      parked: z.array(goalSchema).max(50),
      stopDoing: z.array(prose).max(50),
    })
    .nullable(),
  isPlanStale: z.boolean(),
  story: z
    .object({ story: storySchema, fingerprint: z.string().max(50_000), withheld: z.number().int().min(0) })
    .nullable(),
});

export const saveYearSchema = z.object({ state: yearStateSchema });
