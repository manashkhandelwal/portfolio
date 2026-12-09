// Tiny event bus so any button on the page can open the chat (optionally with a question).
export const CHAT_OPEN_EVENT = "mk:open-chat";

export function openChat(question?: string) {
  window.dispatchEvent(new CustomEvent<string | undefined>(CHAT_OPEN_EVENT, { detail: question }));
}
