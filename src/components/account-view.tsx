"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MIN_PASSWORD_LENGTH } from "@/lib/account";
import { useAccount } from "@/state/account-context";
import { useTask } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { Button, ErrorMessage, PageHeader } from "./ui";

export function AccountView() {
  const { isAvailable, account } = useAccount();
  if (account) return <AccountDetails email={account.email} />;
  if (isAvailable) return <SignInForm />;
  return (
    <PageHeader title="Guest mode">
      Accounts aren&apos;t set up on this site. Every other feature works without one.
    </PageHeader>
  );
}

const MODES = {
  signIn: { title: "Sign in", submit: "Sign in", other: "Create an account", autoComplete: "current-password" },
  signUp: { title: "Create an account", submit: "Create account", other: "I have an account", autoComplete: "new-password" },
} as const;

function SignInForm() {
  const { signIn, signUp } = useAccount();
  const { getState } = useYear();
  const { run, isPending, error } = useTask();
  const router = useRouter();
  const [mode, setMode] = useState<keyof typeof MODES>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { title, submit, other, autoComplete } = MODES[mode];

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const send = mode === "signIn" ? signIn : signUp;
    const snapshot = await run(() => send({ email, password }));
    if (!snapshot) return;
    const hasYear = snapshot.saved !== null || getState().entries.length > 0;
    router.push(hasYear ? "/overview" : "/");
  };

  return (
    <>
      <PageHeader title={title}>
        Your year is saved as you work, and only you can open it. Entries you hide from the AI are never saved.
      </PageHeader>
      <form onSubmit={onSubmit} className="max-w-sm space-y-4">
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
        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={72}
            autoComplete={autoComplete}
            aria-describedby="password-hint"
            className="field"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <p id="password-hint" className="mt-1 text-sm text-muted">
            At least {MIN_PASSWORD_LENGTH} characters.
          </p>
        </div>
        <ErrorMessage>{error}</ErrorMessage>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isBusy={isPending}>
            {submit}
          </Button>
          <Button variant="secondary" onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}>
            {other}
          </Button>
        </div>
      </form>
      <p className="mt-8 text-muted">
        You can also{" "}
        <Link href="/" className="link">
          continue as a guest
        </Link>
        . Everything works except saving and story links.
      </p>
    </>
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

  const removeAccount = () => {
    if (!window.confirm("Delete your account, your saved year and your story link? This can't be undone.")) return;
    void run(deleteAccount);
  };

  return (
    <>
      <PageHeader title="Your account">Signed in as {email}.</PageHeader>
      <div className="max-w-2xl space-y-4">
        <p>Your year is saved as you work, so you can open it on any device. Only you can open it.</p>
        {hidden > 0 && (
          <p>
            {hidden} {hidden === 1 ? "entry is" : "entries are"} hidden from the AI. They aren&apos;t saved, so they
            disappear when you sign out.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => run(leave)} isBusy={isPending}>
            Sign out
          </Button>
          <Button variant="secondary" onClick={removeAccount} disabled={isPending}>
            Delete account
          </Button>
        </div>
        <ErrorMessage>{error}</ErrorMessage>
      </div>
    </>
  );
}
