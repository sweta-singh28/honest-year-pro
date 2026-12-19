"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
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
        Add anything that recorded it. Honest Year reads it all together and shows you what it adds up to.
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <h2 className="sr-only">Upload files</h2>
          <DropArea isReading={isReading} onFiles={(files) => void addFiles(files)} />
          <div id="upload-help" className="mt-5 grid gap-4 text-sm text-muted sm:grid-cols-2">
            <p>
              <span className="block font-medium text-ink">Read in your browser</span>
              Journals, calendars, CSV, Word and Excel. Nothing in them goes to the AI until you ask for insights.{" "}
              {LOCAL_EXTENSIONS.join(", ")}, up to 2 MB each.
            </p>
            <p>
              <span className="block font-medium text-ink">Read by Gemini</span>
              PDFs and photos are sent to Google&apos;s Gemini as soon as you add them. {AI_EXTENSIONS.join(", ")}, up
              to 3 MB for a PDF.
            </p>
          </div>
        </section>

        <section className="flex flex-col justify-between gap-8 rounded-card bg-accent p-6 sm:p-8">
          <div>
            <h2 className="text-3xl leading-tight tracking-tight">Try it with a sample year</h2>
            <p className="mt-3">The fictional 2026 of Asha, a product designer in Pune.</p>
          </div>
          <div>
            <Button variant="strong" onClick={openSample} isBusy={isReading}>
              Load sample year
            </Button>
          </div>
        </section>

        <form className="card grid gap-x-8 gap-y-4 lg:col-span-3 lg:grid-cols-3" onSubmit={handlePaste}>
          <div>
            <h2 className="mb-4 text-2xl">Or paste text</h2>
            <label className="label" htmlFor="paste-type">
              What is it?
            </label>
            <select
              id="paste-type"
              className="field"
              value={pasteType}
              onChange={(event) => setPasteType(event.target.value)}
            >
              {PASTE_TYPES.map(({ fileName, label }) => (
                <option key={fileName} value={fileName}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="label" htmlFor="paste-text">
              Text
            </label>
            <textarea
              id="paste-text"
              className="field mb-3"
              rows={4}
              required
              value={pasted}
              onChange={(event) => setPasted(event.target.value)}
              placeholder="4 March 2026: Third late call this week..."
            />
            <Button type="submit" variant="secondary" isBusy={isReading}>
              Add text
            </Button>
          </div>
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
        <section className="card mt-4">
          <h2 className="mb-5 text-2xl">Whose year is it?</h2>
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
        </section>
      )}
    </>
  );
}

interface DropAreaProps {
  isReading: boolean;
  onFiles: (files: File[]) => void;
}

/** Takes dropped files, and opens the file picker when it is clicked or chosen with the keyboard. */
function DropArea({ isReading, onFiles }: DropAreaProps) {
  const [isOver, setIsOver] = useState(false);

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsOver(false);
    if (!isReading) onFiles([...event.dataTransfer.files]);
  };

  const handleChoice = (event: ChangeEvent<HTMLInputElement>) => {
    onFiles([...(event.target.files ?? [])]);
    // Clearing the input lets the same file be chosen again after it is fixed.
    event.target.value = "";
  };

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
      className={`flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-6 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 has-disabled:cursor-not-allowed has-disabled:opacity-60 ${
        isOver ? "border-ink bg-accent-soft" : "border-control/50 bg-sunken hover:bg-accent-soft"
      }`}
    >
      <span className="text-3xl tracking-tight">Drop your files here</span>
      <span className="mt-2 text-muted">Journals, calendars, expenses, project notes, receipts or photos</span>
      <span className="mt-6 rounded-3xl bg-accent px-6 py-3 text-sm font-medium">Choose files</span>
      <input
        type="file"
        multiple
        disabled={isReading}
        aria-describedby="upload-help"
        accept={SUPPORTED_EXTENSIONS.join(",")}
        onChange={handleChoice}
        className="sr-only"
      />
    </label>
  );
}
