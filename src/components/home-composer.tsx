import { Paperclip } from "lucide-react";
import { useState, type DragEvent, type FormEvent } from "react";
import { Button } from "./ui";

const PASTE_TYPES = [
  { fileName: "Pasted journal.txt", label: "Journal or notes" },
  { fileName: "Pasted project log.txt", label: "Project log" },
  { fileName: "Pasted table.csv", label: "CSV with a header row" },
] as const;

interface HomeComposerProps {
  isReading: boolean;
  onFiles: (files: File[]) => void;
  onChooseFiles: () => void;
}

/** One box for everything: type or paste text, drop files on it, or open the file picker. */
export function HomeComposer({ isReading, onFiles, onChooseFiles }: HomeComposerProps) {
  const [pasted, setPasted] = useState("");
  const [pasteType, setPasteType] = useState<string>(PASTE_TYPES[0].fileName);
  const [isOver, setIsOver] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onFiles([new File([pasted], pasteType)]);
    setPasted("");
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsOver(false);
    if (!isReading) onFiles([...event.dataTransfer.files]);
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        onDragOver={(event) => {
          event.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={handleDrop}
        className="composer relative p-3 has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2"
      >
        <textarea
          aria-label="Text to add"
          aria-describedby="add-help"
          rows={4}
          required
          value={pasted}
          onChange={(event) => setPasted(event.target.value)}
          placeholder="Paste a journal, notes or a table, or drop your files here"
          className="block w-full resize-y bg-transparent px-3 py-2 text-lg outline-none placeholder:text-muted"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <select
            aria-label="What the pasted text is"
            className="field w-auto rounded-3xl border-line text-sm max-sm:w-full"
            value={pasteType}
            onChange={(event) => setPasteType(event.target.value)}
          >
            {PASTE_TYPES.map(({ fileName, label }) => (
              <option key={fileName} value={fileName}>
                {label}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:*:flex-1 sm:ml-auto">
            <Button variant="secondary" onClick={onChooseFiles} disabled={isReading}>
              <Paperclip aria-hidden="true" />
              Choose files
            </Button>
            <Button type="submit" isBusy={isReading}>
              Add to my year
            </Button>
          </div>
        </div>
        {isOver && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[inherit] bg-accent-soft text-xl font-medium">
            Drop to add
          </p>
        )}
      </form>
      <p id="add-help" className="mt-4 text-center text-sm text-muted">
        Journals, calendars, CSV, Word and Excel files are read in your browser, up to 2 MB each. PDFs (up to 3 MB) and
        photos are sent to Google&apos;s Gemini as soon as you add them.
      </p>
    </>
  );
}
