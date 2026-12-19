"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { AI_EXTENSIONS, LOCAL_EXTENSIONS, SUPPORTED_EXTENSIONS } from "@/lib/parse";
import type { Profile } from "@/lib/types";
import { useImport } from "@/state/use-import";
import { useYear } from "@/state/year-context";
import { Button, ButtonLink, ErrorMessage, Notice, PageHeader, Progress } from "./ui";

const PASTE_TYPES = [
  { fileName: "Pasted journal.txt", label: "Journal or notes" },
  { fileName: "Pasted project log.txt", label: "Project log or retrospective" },
  { fileName: "Pasted table.csv", label: "CSV with a header row" },
] as const;

export function ImportView() {
  const { state, dispatch } = useYear();
  const router = useRouter();
  const { addFiles, loadSample, isReading, messages, error } = useImport();
  const [pasted, setPasted] = useState("");
  const [pasteType, setPasteType] = useState<string>(PASTE_TYPES[0].fileName);

  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    void addFiles([...(event.target.files ?? [])]);
    // Clearing the input lets the same file be chosen again after it is fixed.
    event.target.value = "";
  };

  const handlePaste = (event: FormEvent) => {
    event.preventDefault();
    void addFiles([new File([pasted], pasteType)]);
    setPasted("");
  };

  const openSample = async () => {
    if (await loadSample()) router.push("/overview");
  };

  const updateProfile = (profile: Partial<Profile>) => dispatch({ type: "profileChanged", profile });

  return (
    <>
      <PageHeader title="What happened this year?">
        Add anything that recorded it: journals, calendar exports, expenses, activity logs, project notes,
        receipts or photos.
      </PageHeader>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-accent-soft p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">Try it with a sample year</h2>
          <p className="mt-1 text-muted">The fictional 2026 of Asha, a product designer in Pune.</p>
        </div>
        <Button onClick={openSample} isBusy={isReading}>Load sample year</Button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="panel flex flex-col">
          <h2 className="text-lg font-semibold">Upload files</h2>
          <div id="upload-help" className="mb-4 mt-1 space-y-2 text-sm text-muted">
            <p>
              Journals, calendars, CSV, Word and Excel files are read in your browser. Nothing in them goes to the AI
              until you ask for insights. {LOCAL_EXTENSIONS.join(", ")}, up to 2 MB each.
            </p>
            <p>
              PDFs and photos are read by Google&apos;s Gemini, so they are sent as soon as you add them.{" "}
              {AI_EXTENSIONS.join(", ")}, up to 3 MB for a PDF.
            </p>
          </div>
          <label className="flex min-h-40 flex-1 cursor-pointer items-center justify-center rounded-md border border-dashed border-control p-4 font-medium focus-within:outline-2 focus-within:outline-offset-2 hover:bg-sunken has-disabled:cursor-not-allowed has-disabled:opacity-60">
            Choose files
            <input
              type="file"
              multiple
              disabled={isReading}
              aria-describedby="upload-help"
              accept={SUPPORTED_EXTENSIONS.join(",")}
              onChange={handleUpload}
              className="sr-only"
            />
          </label>
        </div>

        <form className="panel" onSubmit={handlePaste}>
          <h2 className="mb-4 text-lg font-semibold">Or paste text</h2>
          <label className="label" htmlFor="paste-type">
            What is it?
          </label>
          <select
            id="paste-type"
            className="field mb-4"
            value={pasteType}
            onChange={(event) => setPasteType(event.target.value)}
          >
            {PASTE_TYPES.map(({ fileName, label }) => (
              <option key={fileName} value={fileName}>
                {label}
              </option>
            ))}
          </select>
          <label className="label" htmlFor="paste-text">
            Text
          </label>
          <textarea
            id="paste-text"
            className="field mb-4"
            rows={5}
            required
            value={pasted}
            onChange={(event) => setPasted(event.target.value)}
            placeholder="4 March 2026: Third late call this week..."
          />
          <Button type="submit" variant="secondary" isBusy={isReading}>
            Add text
          </Button>
        </form>
      </div>

      <Progress isActive={isReading}>Reading your files.</Progress>
      <div role="status" className="mt-5">
        {messages.length > 0 && (
          <Notice>
            <ul>
              {messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </Notice>
        )}
      </div>
      <ErrorMessage>{error}</ErrorMessage>

      {state.entries.length > 0 && (
        <div className="panel mt-5">
          <h2 className="mb-4 text-lg font-semibold">Whose year is it?</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="subject">
                This year belongs to
              </label>
              <select
                id="subject"
                className="field"
                value={state.profile.subject}
                onChange={(event) => updateProfile({ subject: event.target.value as Profile["subject"] })}
              >
                <option value="person">Me</option>
                <option value="team">My team</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="name">
                Name (optional)
              </label>
              <input
                id="name"
                className="field"
                maxLength={60}
                value={state.profile.name}
                onChange={(event) => updateProfile({ name: event.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="year">
                Year to review
              </label>
              <input
                id="year"
                type="number"
                min={1970}
                max={2100}
                className="field"
                value={state.profile.year}
                onChange={(event) => updateProfile({ year: event.target.valueAsNumber || state.profile.year })}
              />
            </div>
          </div>
          <div className="mt-5">
            <ButtonLink href="/evidence">Check {state.entries.length} entries</ButtonLink>
          </div>
        </div>
      )}
    </>
  );
}
