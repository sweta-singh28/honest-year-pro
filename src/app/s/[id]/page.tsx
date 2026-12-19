import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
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
    <main className="mx-auto max-w-2xl px-5 py-12 sm:py-20">
      <p className="mb-4 text-muted">A look back at {shared.year}</p>
      <StoryText story={shared.story} titleAs="h1" />
      <p className="mt-16 border-t border-line pt-6 text-sm text-muted">
        Written with{" "}
        <Link href="/" className="link">
          Honest Year
        </Link>{" "}
        from entries its author chose to share.
      </p>
    </main>
  );
}
