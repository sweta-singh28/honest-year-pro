"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MIN_PASSWORD_LENGTH } from "@/lib/account";
import { useAccount } from "@/state/account-context";
import { useTask } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { YearOrbit } from "./art";
import { ConfirmButton } from "./confirm-button";
import { LeadCard } from "./lead-card";
import { Button, ButtonLink, ErrorMessage } from "./ui";

export function AccountView() {
  const { isAvailable, account } = useAccount();
  if (account) return <AccountDetails email={account.email} />;
  if (isAvailable) return <SignInCard />;
  return (
    <LeadCard title="Guest mode">
      <p className="mb-5 text-lg">Accounts aren&apos;t set up on this site. Every other feature works without one.</p>
      <ButtonLink href="/" variant="bright">
        Go to Home
      </ButtonLink>
    </LeadCard>
  );
}

const MODES = {
  signIn: { label: "Sign in", autoComplete: "current-password" },
  signUp: { label: "Create account", autoComplete: "new-password" },
} as const;
type Mode = keyof typeof MODES;

function SignInCard() {
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-card bg-surface lg:min-h-144 lg:grid-cols-2">
      <section className="hero relative flex flex-col justify-end overflow-hidden rounded-none p-6 sm:p-9">
        <YearOrbit className="mx-auto mb-auto size-80 max-lg:hidden" />
        <h1 className="text-3xl leading-tight font-medium sm:text-5xl">Keep your year</h1>
        <p className="mt-2 text-lg">Saved as you work. Only you can open it.</p>
      </section>
      <SignInForm />
    </div>
  );
}

function SignInForm() {
  const { signIn, signUp } = useAccount();
  const { getState } = useYear();
  const { run, isPending, error } = useTask();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const send = mode === "signIn" ? signIn : signUp;
    const snapshot = await run(() => send({ email, password }));
    if (!snapshot) return;
    const hasYear = snapshot.saved !== null || getState().entries.length > 0;
    router.push(hasYear ? "/overview" : "/");
  };

  return (
    <div className="flex flex-col justify-center gap-6 p-5 sm:p-9">
      <ModeSwitch mode={mode} onChange={setMode} />
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label className="label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            className="field"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <PasswordField value={password} onChange={setPassword} autoComplete={MODES[mode].autoComplete} />
        <ErrorMessage>{error}</ErrorMessage>
        <div className="grid">
          <Button type="submit" isBusy={isPending}>
            {MODES[mode].label}
          </Button>
        </div>
      </form>
      <Link href="/" className="link w-fit self-center text-sm">
        Continue as a guest
      </Link>
    </div>
  );
}

function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <div role="group" aria-label="New or returning" className="grid grid-cols-2 gap-1 rounded-full bg-tonal p-1">
      {(Object.keys(MODES) as Mode[]).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === mode}
          onClick={() => onChange(option)}
          className="min-h-10 rounded-full text-sm font-medium transition-colors aria-pressed:bg-highlight"
        >
          {MODES[option].label}
        </button>
      ))}
    </div>
  );
}

interface PasswordFieldProps {
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}

function PasswordField({ value, onChange, autoComplete }: PasswordFieldProps) {
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;

  return (
    <div>
      <label className="label" htmlFor="password">
        Password
      </label>
      <div className="relative">
        <input
          id="password"
          type={isShown ? "text" : "password"}
          required
          minLength={MIN_PASSWORD_LENGTH}
          maxLength={72}
          autoComplete={autoComplete}
          aria-describedby="password-hint"
          className="field pr-12"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          aria-label={isShown ? "Hide password" : "Show password"}
          onClick={() => setIsShown(!isShown)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-xl text-muted hover:text-ink"
        >
          <Icon aria-hidden="true" className="size-4.5" />
        </button>
      </div>
      <p id="password-hint" className="mt-1.5 text-sm text-muted">
        At least {MIN_PASSWORD_LENGTH} characters.
      </p>
    </div>
  );
}

function AccountDetails({ email }: { email: string }) {
  const { signOut, deleteAccount, saveNow } = useAccount();
  const { entries } = useYear().state;
  const { run, isPending, error } = useTask();
  const hidden = entries.filter((entry) => entry.visibility === "excluded").length;

  const leave = async () => {
    const isSaved = await saveNow();
    if (!isSaved && !window.confirm("Your latest changes couldn't be saved. Sign out and lose them?")) return;
    await signOut();
  };

  return (
    <>
      <LeadCard title="Your account">
        <p className="mb-5 text-lg break-words">Signed in as {email}</p>
        <Button variant="bright" onClick={() => run(leave)} isBusy={isPending}>
          Sign out
        </Button>
        {error && (
          <div className="composer mt-4 px-4 pb-3">
            <ErrorMessage>{error}</ErrorMessage>
          </div>
        )}
      </LeadCard>
      <section className="card mt-4 flex flex-wrap items-center justify-between gap-4 sm:p-7">
        <div className="max-w-2xl">
          <p>Your year is saved as you work. Open it on any device.</p>
          {hidden > 0 && (
            <p className="mt-1 text-sm text-muted">
              {hidden} {hidden === 1 ? "entry is" : "entries are"} hidden from the AI. They aren&apos;t saved, so they
              disappear when you sign out.
            </p>
          )}
        </div>
        <ConfirmButton
          variant="secondary"
          question="Delete your account?"
          detail="This also deletes your saved year and your story link. You can't undo it."
          confirmLabel="Delete it"
          onConfirm={deleteAccount}
        >
          Delete account
        </ConfirmButton>
      </section>
    </>
  );
}
