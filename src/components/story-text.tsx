import type { PublicStory } from "@/lib/account";

interface StoryTextProps {
  story: PublicStory["story"];
  /** "h1" when the story is the whole page. */
  titleAs?: "h1" | "h2";
}

/** The story itself, looking the same to its author and to anyone with the link. */
export function StoryText({ story, titleAs: Title = "h2" }: StoryTextProps) {
  const ChapterTitle = Title === "h1" ? "h2" : "h3";
  return (
    <>
      <header className="rounded-card bg-accent px-6 py-12 sm:px-12 sm:py-20">
        <Title className="max-w-3xl text-5xl tracking-tight text-balance sm:text-6xl">{story.title}</Title>
        <p className="mt-6 max-w-2xl text-xl leading-relaxed">{story.opening}</p>
      </header>
      <div className="mt-4 space-y-12 rounded-card bg-surface px-6 py-10 sm:px-12 sm:py-14">
        {story.chapters.map((chapter) => (
          <section key={chapter.heading} className="grid gap-x-10 gap-y-3 lg:grid-cols-[15rem_1fr]">
            <ChapterTitle className="text-2xl leading-snug">{chapter.heading}</ChapterTitle>
            <p className="max-w-2xl text-lg leading-relaxed">{chapter.body}</p>
          </section>
        ))}
        <p className="max-w-3xl text-2xl leading-snug">{story.closing}</p>
      </div>
    </>
  );
}
