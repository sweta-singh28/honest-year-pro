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
      <header className="ember rounded-none px-6 pt-24 pb-8 sm:px-10 sm:pt-40 sm:pb-12">
        <Title className="max-w-2xl text-4xl leading-none font-medium tracking-tighter text-balance sm:text-6xl">
          {story.title}
        </Title>
        <p className="mt-6 max-w-xl text-lg leading-relaxed sm:text-xl">{story.opening}</p>
      </header>
      <div className="space-y-10 bg-surface px-6 py-8 sm:px-10 sm:py-12">
        {story.chapters.map((chapter) => (
          <section key={chapter.heading} className="grid gap-x-10 gap-y-2 xl:grid-cols-[13rem_1fr]">
            <ChapterTitle className="text-xl leading-snug font-medium">{chapter.heading}</ChapterTitle>
            <p className="max-w-2xl text-lg leading-relaxed">{chapter.body}</p>
          </section>
        ))}
        <p className="max-w-3xl border-t border-line pt-8 text-xl leading-snug sm:text-2xl">{story.closing}</p>
      </div>
    </>
  );
}
