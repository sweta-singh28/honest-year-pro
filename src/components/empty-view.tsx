import { CenteredMessage } from "./centered-message";
import { ButtonLink } from "./ui";

/** Shown on every page until there is a year to work with. */
export function EmptyView({ pageName }: { pageName: string }) {
  return (
    <CenteredMessage
      title={`${pageName} needs a year first`}
      text="Add your notes, calendar or expenses. It takes a minute."
    >
      <ButtonLink href="/">Add my year</ButtonLink>
    </CenteredMessage>
  );
}
