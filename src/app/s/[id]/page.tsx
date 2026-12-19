import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { APP_NAME } from "@/lib/brand";
import { LeadCard } from "@/components/lead-card";
import { StoryText } from "@/components/story-text";
import { findSharedStory } from "@/server/saved-years";

interface SharedStoryPageProps {
  params: Promise<{ id: string }>;
}

/** The title and the page both need the story, so it is read once per request. */
const loadStory = cache(findSharedStory);

export async function generateMetadata({ params }: SharedStoryPageProps): Promise<Metadata> {
  const shared = await loadStory((await params).id);
  return { title: shared?.story.title ?? "Story not found", robots: { index: false, follow: false } };
}

export default async function SharedStoryPage({ params }: SharedStoryPageProps) {
  const shared = await loadStory((await params).id);
  if (!shared) notFound();

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-14">
      <p className="mb-4 px-2 text-lg">A look back at {shared.year}</p>
      <LeadCard title={shared.story.title} />
      <StoryText story={shared.story} />
      <p className="mt-8 px-2 text-sm text-muted">
        Written with{" "}
        <Link href="/" className="link">
          {APP_NAME}
        </Link>{" "}
        from entries its author chose to share.
      </p>
    </main>
  );
}
