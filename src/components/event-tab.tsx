/** Stays on the right edge of every page. A small screen has no room beside the page, so there it ends the page. */
export function EventTab() {
  return (
    <p className="bg-ink text-surface max-lg:mx-auto max-lg:mb-6 max-lg:w-fit max-lg:rounded-full max-lg:px-4 max-lg:py-1.5 max-lg:text-xs lg:rotate-180 lg:rounded-r-xl lg:px-2 lg:py-4 lg:text-sm lg:[writing-mode:vertical-rl]">
      <span className="text-highlight">PromptWars</span> Raipur
    </p>
  );
}
