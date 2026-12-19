import { CenteredMessage } from "@/components/centered-message";
import { ButtonLink } from "@/components/ui";
import { APP_NAME } from "@/lib/brand";

export default function StoryNotFound() {
  return (
    <main className="px-4">
      <CenteredMessage title="This story isn't available" text="The link may be wrong, or its author turned it off.">
        <ButtonLink href="/">Open {APP_NAME}</ButtonLink>
      </CenteredMessage>
    </main>
  );
}
