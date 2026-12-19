import { useRef, type ReactNode } from "react";
import { useTask } from "@/state/use-request";
import { Button, ErrorMessage, type ButtonVariant } from "./ui";

interface ConfirmButtonProps {
  /** The button that asks, and the one that goes ahead. */
  children: ReactNode;
  variant?: ButtonVariant;
  question: string;
  /** What will be lost. */
  detail: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}

/** Asks before something that can't be undone. The browser keeps the focus inside, and Escape closes it. */
export function ConfirmButton({ children, variant, question, detail, confirmLabel, onConfirm }: ConfirmButtonProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { run, isPending, error } = useTask();

  const confirm = () =>
    run(async () => {
      await onConfirm();
      dialog.current?.close();
    });

  return (
    <>
      <Button variant={variant} onClick={() => dialog.current?.showModal()}>
        {children}
      </Button>
      <dialog
        ref={dialog}
        aria-label={question}
        // Only the dimmed area around the card is the dialog itself.
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-card bg-surface text-ink shadow-float backdrop:bg-ink/45 open:animate-enter"
      >
        <div className="p-6 sm:p-7">
          <h2 className="text-2xl leading-tight font-medium">{question}</h2>
          <p className="mt-2 text-muted">{detail}</p>
          <ErrorMessage>{error}</ErrorMessage>
          <div className="mt-6 flex gap-2 *:flex-1">
            <Button variant="secondary" onClick={() => dialog.current?.close()}>
              Keep it
            </Button>
            <Button variant="danger" onClick={() => void confirm()} isBusy={isPending}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
