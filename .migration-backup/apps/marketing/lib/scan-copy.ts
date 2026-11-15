/** First sentence. Marketing pages lead with one claim, then the next action. */
export function lead(text: string): string {
  const trimmed = text.trim();
  const end = trimmed.indexOf(". ");
  if (end === -1) return trimmed;
  return trimmed.slice(0, end + 1);
}
