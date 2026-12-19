import type { PublicStory } from "@/lib/account";

/** The story under its title, looking the same to its author and to anyone with the link. */
export function StoryText({ story }: { story: PublicStory["story"] }) {
  return (
    <article className="row-list mt-4 *:py-6">
      <p className="text-xl leading-snug lg:pr-[25%]">{story.opening}</p>
      {story.chapters.map((chapter) => (
        <section key={chapter.heading} className="grid gap-x-10 gap-y-2 lg:grid-cols-[14rem_1fr]">
          <h2 className="text-lg leading-snug font-medium">{chapter.heading}</h2>
          <p className="max-w-3xl leading-relaxed">{chapter.body}</p>
        </section>
      ))}
      <p className="text-xl leading-snug lg:pr-[25%]">{story.closing}</p>
    </article>
  );
}
