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
    <div className="max-w-2xl text-lg leading-relaxed">
      <Title className="mb-5 text-4xl font-semibold tracking-tight">{story.title}</Title>
      <p className="mb-8">{story.opening}</p>
      {story.chapters.map((chapter) => (
        <section key={chapter.heading} className="mb-8">
          <ChapterTitle className="mb-2 text-xl font-semibold">{chapter.heading}</ChapterTitle>
          <p>{chapter.body}</p>
        </section>
      ))}
      <p>{story.closing}</p>
    </div>
  );
}
