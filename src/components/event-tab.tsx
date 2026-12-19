/** Stays on the right edge of every page. A phone has no room beside the page, so there it ends the page. */
export function EventTab() {
  return (
    <p className="bg-ink text-xs text-surface max-sm:mx-auto max-sm:mb-6 max-sm:w-fit max-sm:rounded-full max-sm:px-4 max-sm:py-1.5 sm:fixed sm:top-1/2 sm:right-0 sm:z-10 sm:-translate-y-1/2 sm:rotate-180 sm:rounded-r-xl sm:px-0.5 sm:py-4 sm:[writing-mode:vertical-rl] min-[90rem]:px-2 min-[90rem]:text-sm">
      <span className="text-highlight">PromptWars</span> Raipur
    </p>
  );
}
