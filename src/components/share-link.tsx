import { Link2 } from "lucide-react";
import { useState } from "react";
import { useAccount } from "@/state/account-context";
import { useTask } from "@/state/use-request";
import { Button, ButtonLink, ErrorMessage } from "./ui";

/** Turns the story's public page on and off. */
export function ShareLink() {
  const { isAvailable, account, conflict, sharedStoryId, startSharing, stopSharing } = useAccount();
  const { run, isPending, error } = useTask();
  if (!isAvailable || conflict) return null;

  return (
    <section aria-labelledby="share-heading" className="card">
      <h2 id="share-heading" className="text-lg font-medium">
        Share a link
      </h2>
      <p className="mt-1 mb-4 text-sm text-muted">
        Anyone with the link can read the story above and nothing else. It turns off by itself if you change your
        entries or what&apos;s private.
      </p>
      {!account && (
        <ButtonLink href="/account" variant="secondary">
          Sign in to create a link
        </ButtonLink>
      )}
      {account && !sharedStoryId && (
        <Button onClick={() => run(startSharing)} isBusy={isPending}>
          <Link2 aria-hidden="true" />
          Create link
        </Button>
      )}
      {account && sharedStoryId && (
        <ActiveLink
          id={sharedStoryId}
          onUpdate={() => run(startSharing)}
          onStop={() => run(stopSharing)}
          isPending={isPending}
        />
      )}
      <ErrorMessage>{error}</ErrorMessage>
    </section>
  );
}

interface ActiveLinkProps {
  id: string;
  onUpdate: () => void;
  onStop: () => void;
  isPending: boolean;
}

function ActiveLink({ id, onUpdate, onStop, isPending }: ActiveLinkProps) {
  const [status, setStatus] = useState("");
  const path = `/s/${id}`;
  const url = `${window.location.origin}${path}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied.");
    } catch {
      setStatus("Your browser blocked copying. Select the link and copy it.");
    }
  };

  return (
    <>
      <p className="mb-4 rounded-xl bg-sunken p-3 text-sm break-all">
        <a href={path} target="_blank" rel="noreferrer" className="link">
          {url}
        </a>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={copy}>Copy link</Button>
        <Button variant="secondary" onClick={onUpdate} disabled={isPending}>
          Update the shared story
        </Button>
        <Button variant="secondary" onClick={onStop} disabled={isPending}>
          Turn off link
        </Button>
        <p role="status" className="text-muted">
          {status}
        </p>
      </div>
    </>
  );
}
