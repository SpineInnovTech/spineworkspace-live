// ── Configured intelligence route (OpenRouter/free by default) ──────────

export async function callFreeIntelligence(
  conversationText: string,
  env: { OPENROUTER_API_KEY?: string }
): Promise<TriageExtraction[]> {
  if (!env.OPENROUTER_API_KEY) {
    throw new Error("MODEL_ROUTE_UNAVAILABLE: no configured triage model binding");
  }
  const userMessage = `Here is the conversation to analyze:\\n\\n${conversationText.slice(0, 8000)}`;
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "openrouter/free",
      messages: [
        { role: "system", content: EXTRACTION_PROMPT },
        { role: "user", content: userMessage },
      ],
      max_tokens: 2000,
    }),
  });
  if (!response.ok) throw new Error(`MODEL_ROUTE_UNAVAILABLE: HTTP ${response.status}`);
  const data = await response.json() as {
    choices?: Array<{ message?: {content?: string | null} }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) return [];
  return parseExtractions(content);
}

