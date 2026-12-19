/** Any button can open the chat with popoverTarget={ASK_CHAT_ID}. */
export const ASK_CHAT_ID = "ask-chat";

/** For opening the chat after something else happened, such as sending a question. */
export function openAskChat() {
  const chat = document.getElementById(ASK_CHAT_ID);
  if (chat && !chat.matches(":popover-open")) chat.showPopover();
}

/** For links inside the chat, which would otherwise stay open on the next page. */
export function closeAskChat() {
  document.getElementById(ASK_CHAT_ID)?.hidePopover();
}
