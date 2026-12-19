import { X } from "lucide-react";
import { useRef } from "react";
import { flushSync } from "react-dom";
import { useGuide } from "@/state/use-guide";
import { GuideSteps } from "./guide-steps";

const TITLE = "Jury guide";
const SHEET_ID = "guide-sheet";
const TAB =
  "fixed right-0 bottom-6 z-10 min-h-11 rounded-l-full bg-highlight pr-4 pl-5 text-sm font-medium shadow-float";
const CLOSE =
  "-mt-1 -mr-1 flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-tonal hover:text-ink";

/**
 * What the app is and what to try on each page. On a wide screen it sits beside the page and never covers it.
 * On a small one there is no room for that, so a tab on the right edge opens it.
 */
export function Guide({ pathname }: { pathname: string }) {
  const { isOpen, setIsOpen } = useGuide();
  const openButton = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  // Closing takes away the button that was pressed, so focus goes to the one that brings the guide back.
  const close = () => {
    flushSync(() => setIsOpen(false));
    openButton.current?.focus();
  };

  return (
    <aside aria-label={TITLE} className="shrink-0">
      {isOpen ? (
        <div className="card sticky top-21 ml-4 max-h-[calc(100dvh-6rem)] w-64 overflow-y-auto max-xl:hidden">
          <GuideSteps title={TITLE} pathname={pathname}>
            <button type="button" aria-label="Close guide" onClick={close} className={CLOSE}>
              <X aria-hidden="true" className="size-4.5" />
            </button>
          </GuideSteps>
        </div>
      ) : (
        <button ref={openButton} type="button" onClick={() => setIsOpen(true)} className={`${TAB} max-xl:hidden`}>
          {TITLE}
        </button>
      )}

      <button type="button" popoverTarget={SHEET_ID} className={`${TAB} xl:hidden`}>
        {TITLE}
      </button>
      <div
        ref={sheet}
        id={SHEET_ID}
        popover="auto"
        className="card fixed inset-auto right-3 bottom-20 m-0 max-h-[calc(100dvh-7rem)] w-72 overflow-y-auto text-ink shadow-float xl:hidden"
      >
        <GuideSteps title={TITLE} pathname={pathname} onOpened={() => sheet.current?.hidePopover()}>
          <button
            type="button"
            aria-label="Close guide"
            popoverTarget={SHEET_ID}
            popoverTargetAction="hide"
            className={CLOSE}
          >
            <X aria-hidden="true" className="size-4.5" />
          </button>
        </GuideSteps>
      </div>
    </aside>
  );
}
