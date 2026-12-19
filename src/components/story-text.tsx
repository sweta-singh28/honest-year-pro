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
      <header className="hero rounded-none px-5 pt-14 pb-7 sm:px-9 sm:pt-24 sm:pb-9">
        <Title className="max-w-2xl text-3xl leading-tight font-medium sm:text-5xl">{story.title}</Title>
        <p className="mt-3 max-w-xl text-lg leading-relaxed">{story.opening}</p>
      </header>
      <div className="space-y-7 bg-surface px-5 py-7 sm:px-9 sm:py-9">
        {story.chapters.map((chapter) => (
          <section key={chapter.heading} className="grid gap-x-10 gap-y-2 xl:grid-cols-[13rem_1fr]">
            <ChapterTitle className="text-xl leading-snug font-medium">{chapter.heading}</ChapterTitle>
            <p className="max-w-2xl leading-relaxed">{chapter.body}</p>
          </section>
        ))}
        <p className="max-w-3xl border-t border-line pt-6 text-xl leading-snug">{story.closing}</p>
      </div>
    </>
  );
}
