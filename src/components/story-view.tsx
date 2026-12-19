"use client";

import { Copy, Download, PenLine } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { downloadText } from "@/lib/download";
import { selectForModel } from "@/lib/evidence";
import {
  isStoryCurrent,
  parsePrivateTerms,
  shareableEntries,
  shareableFingerprint,
  storyHighlights,
  withholdPrivateTerms,
} from "@/lib/privacy";
import { storyToMarkdown } from "@/lib/story";
import { STORY_TONES, type Story, type StoryTone } from "@/lib/types";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { YearOrbit } from "./art";
import { ShareLink } from "./share-link";
import { StoryText } from "./story-text";
import { Button, ErrorMessage, Notice, PageHeader, Progress } from "./ui";

const TONE_LABELS: Record<StoryTone, string> = {
  warm: "Warm, for friends and family",
  plain: "Plain, for colleagues",
  playful: "Playful, for social posts",
};

export function StoryView() {
  const { state, dispatch } = useYear();
  const { send, isPending, error } = useRequest<Story>("/api/story");
  const [tone, setTone] = useState<StoryTone>("warm");
  const { entries, privateTerms, profile, analysis, story: saved } = state;

  const terms = useMemo(() => parsePrivateTerms(privateTerms), [privateTerms]);
  const shareable = useMemo(
    () => selectForModel(shareableEntries(entries, terms), profile.year).selected,
    [entries, terms, profile.year],
  );
  const fingerprint = useMemo(() => shareableFingerprint(entries, terms), [entries, terms]);
  const isReadable = saved !== null && isStoryCurrent(state);
  const isOutdated = saved !== null && !isReadable;
  const leftOut = entries.length - shareable.length;

  const writeStory = async () => {
    const result = await send({
      // The name may itself be a private word, so the story writer never gets it.
      profile: { ...profile, name: "" },
      entries: shareable,
      highlights: storyHighlights(analysis?.insights ?? [], shareable),
      tone,
    });
    if (result) dispatch({ type: "storyWritten", story: { ...withholdPrivateTerms(result, terms), fingerprint } });
  };

  return (
    <>
      <PageHeader title="A story worth sharing">The writer never sees anything you marked private.</PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4 lg:order-last lg:sticky lg:top-24">
          <section className="card space-y-5">
            <ShareableCount shareable={shareable.length} leftOut={leftOut} />
            <div>
              <label className="label" htmlFor="tone">
                Tone
              </label>
              <select
                id="tone"
                className="field"
                value={tone}
                onChange={(event) => setTone(event.target.value as StoryTone)}
              >
                {STORY_TONES.map((option) => (
                  <option key={option} value={option}>
                    {TONE_LABELS[option]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Button onClick={writeStory} isBusy={isPending} disabled={shareable.length === 0}>
                <PenLine aria-hidden="true" />
                {saved ? "Write it again" : "Write my story"}
              </Button>
              <Progress isActive={isPending}>Writing your story.</Progress>
              <ErrorMessage>{error}</ErrorMessage>
            </div>
          </section>
          {isReadable && <ShareLink />}
        </div>

        <div className="min-w-0">
          {isOutdated && <Notice>Your entries or privacy changed, so the old story is hidden. Write it again.</Notice>}
          {isReadable && <StoryArticle story={saved.story} withheld={saved.withheld} />}
          {!saved && <StoryPlaceholder year={profile.year} />}
        </div>
      </div>
    </>
  );
}

function ShareableCount({ shareable, leftOut }: { shareable: number; leftOut: number }) {
  return (
    <div>
      <dl className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-calendar-soft p-4">
          <dt className="text-sm">Can be used</dt>
          <dd className="text-3xl font-medium tracking-tight tabular-nums">{shareable}</dd>
        </div>
        <div className="rounded-xl bg-tonal p-4">
          <dt className="text-sm">Left out</dt>
          <dd className="text-3xl font-medium tracking-tight tabular-nums">{leftOut}</dd>
        </div>
      </dl>
      <Link href="/evidence" className="link mt-2 inline-block text-sm">
        Change what&apos;s private
      </Link>
    </div>
  );
}

/** Says what will appear here, so the page isn't blank before the first story. */
function StoryPlaceholder({ year }: { year: number }) {
  return (
    <div className="hero relative flex min-h-96 flex-col justify-end overflow-hidden p-5 sm:p-8">
      <YearOrbit className="absolute -top-8 -right-8 size-80 max-sm:hidden" />
      <h2 className="relative text-3xl leading-tight font-medium sm:text-5xl">Your {year} goes here</h2>
      <p className="relative mt-2 text-lg">Pick a tone and write it.</p>
    </div>
  );
}

function StoryArticle({ story, withheld }: { story: Story; withheld: number }) {
  const [copyStatus, setCopyStatus] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(storyToMarkdown(story));
      setCopyStatus("Story copied.");
    } catch {
      setCopyStatus("Your browser blocked copying. Use Download instead.");
    }
  };

  const download = () => downloadText("year-in-review.md", storyToMarkdown(story), "text/markdown");

  return (
    <>
      <article className="overflow-hidden rounded-card">
        <StoryText story={story} />
      </article>
      {withheld > 0 && (
        <p className="mt-3 font-medium">{withheld} part(s) were removed because they contained a private word.</p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button onClick={copy}>
          <Copy aria-hidden="true" />
          Copy story
        </Button>
        <Button variant="light" onClick={download}>
          <Download aria-hidden="true" />
          Download
        </Button>
        <p role="status" className="text-muted">
          {copyStatus}
        </p>
      </div>
    </>
  );
}
