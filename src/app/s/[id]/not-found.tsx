import { ButtonLink, PageHeader } from "@/components/ui";

export default function StoryNotFound() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-8 sm:py-20">
      <PageHeader title="This story isn't available">The link may be wrong, or its author turned it off.</PageHeader>
      <ButtonLink href="/">Open Honest Year</ButtonLink>
    </main>
  );
}
