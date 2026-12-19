import { ChevronDown } from "lucide-react";
import { formatNumber } from "@/lib/format";
import type { Entry, Profile } from "@/lib/types";
import { useAccount } from "@/state/account-context";
import { ConfirmButton } from "./confirm-button";
import { HomeProfileForm } from "./home-profile-form";
import { IconTile } from "./icon-tile";
import { KIND_STYLES, KINDS_IN_ORDER } from "./kinds";
import { ButtonLink } from "./ui";

interface HomeSourcesProps {
  entries: Entry[];
  profile: Profile;
  onProfileChange: (profile: Partial<Profile>) => void;
}

/** What has been added so far, and whose year it is. */
export function HomeSources({ entries, profile, onProfileChange }: HomeSourcesProps) {
  const { account, clearYear } = useAccount();
  const total = formatNumber(entries.length);
  const kinds = KINDS_IN_ORDER.map((kind) => ({
    ...KIND_STYLES[kind],
    count: entries.filter((entry) => entry.kind === kind).length,
  })).filter(({ count }) => count > 0);

  return (
    <section className="card sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-lg font-medium">In your {profile.year}</h2>
        <p className="text-sm text-muted tabular-nums">
          {total} entries, kept in {account ? "your account" : "this tab only"}
        </p>
      </div>
      <ul className="my-7 grid grid-cols-2 gap-6 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        {kinds.map(({ label, Icon, tone, count }) => (
          <li key={label} className="flex items-center gap-3.5">
            <IconTile Icon={Icon} tone={tone} />
            <div>
              <p className="text-3xl leading-none font-medium tracking-tight tabular-nums">{formatNumber(count)}</p>
              <p className="mt-1 text-sm text-muted">{label}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <ButtonLink href="/overview">See your overview</ButtonLink>
        <ButtonLink href="/evidence" variant="secondary">
          Check entries
        </ButtonLink>
        <div className="sm:ml-auto">
          <ConfirmButton
            variant="quiet"
            question={`Clear your ${profile.year}?`}
            detail={`This removes all ${total} entries, your insights, answers, plan and story${account ? ", also from your account" : ""}. You can't undo it.`}
            confirmLabel="Clear it"
            onConfirm={clearYear}
          >
            Clear everything
          </ConfirmButton>
        </div>
      </div>
      <details className="group mt-5 border-t border-line pt-3">
        <summary className="flex min-h-9 w-fit cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          Change the name or year
          <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
        </summary>
        <div className="mt-3">
          <HomeProfileForm profile={profile} onChange={onProfileChange} />
        </div>
      </details>
    </section>
  );
}
