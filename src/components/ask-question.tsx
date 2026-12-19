/** What the user asked, on their side of the chat. */
export function Question({ children }: { children: string }) {
  return (
    <h3 className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2 wrap-break-word text-surface">
      {children}
    </h3>
  );
}
