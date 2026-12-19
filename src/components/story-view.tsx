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
import { LeadCard } from "./lead-card";
import { ShareLink } from "./share-link";
import { StoryText } from "./story-text";
import { Button, ErrorMessage, Notice, Progress } from "./ui";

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
      <LeadCard title={isReadable ? saved.story.title : "A story worth sharing"}>
        <div className="composer p-3">
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Tone"
              className="field w-auto grow rounded-full"
              value={tone}
              onChange={(event) => setTone(event.target.value as StoryTone)}
            >
              {STORY_TONES.map((option) => (
                <option key={option} value={option}>
                  {TONE_LABELS[option]}
                </option>
              ))}
            </select>
            <Button onClick={writeStory} isBusy={isPending} disabled={shareable.length === 0}>
              <PenLine aria-hidden="true" />
              {saved ? "Write it again" : "Write my story"}
            </Button>
          </div>
          <div className="px-3">
            <p className="mt-2 text-sm text-muted">
              Uses {shareable.length} entries. {leftOut} left out.{" "}
              <Link href="/evidence" className="link">
                Change what&apos;s private
              </Link>
            </p>
            <Progress isActive={isPending}>Writing your story.</Progress>
            <ErrorMessage>{error}</ErrorMessage>
          </div>
        </div>
      </LeadCard>

      {isOutdated && (
        <div className="mt-4">
          <Notice>Your entries or privacy changed, so the old story is hidden. Write it again.</Notice>
        </div>
      )}
      {isReadable && (
        <>
          <StoryArticle story={saved.story} withheld={saved.withheld} />
          <div className="mt-5">
            <ShareLink />
          </div>
        </>
      )}
    </>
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
      <StoryText story={story} />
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
