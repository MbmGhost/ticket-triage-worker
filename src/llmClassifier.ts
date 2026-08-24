import { CATEGORY_TEMPLATES, FALLBACK_TEMPLATE } from "./templates";
import { classifyTicket as classifyWithKeywords } from "./classifier";
import { log } from "./logger";
import type { ClassificationResult, IncomingTicket } from "./types";

const CLASSIFY_TOOL = {
  name: "classify_ticket",
  description: "Classify a support ticket into one category and report confidence.",
  input_schema: {
    type: "object",
    properties: {
      category_id: {
        type: "string",
        enum: [...CATEGORY_TEMPLATES.map((t) => t.id), FALLBACK_TEMPLATE.id],
      },
      confidence: { type: "number", minimum: 0, maximum: 1 },
      reasoning: { type: "string", description: "One sentence on why this category fits." },
    },
    required: ["category_id", "confidence", "reasoning"],
  },
} as const;

/**
 * Classifies a ticket by asking Claude to pick a category via forced
 * tool-use, then maps that back onto the same template structure the
 * keyword classifier (classifier.ts) uses for severity/tags/response
 * drafting. Falls back to the keyword classifier if no API key is
 * configured or the call fails, so the demo works without any secrets.
 */
export async function classifyWithLLM(
  ticket: IncomingTicket,
  apiKey: string | undefined
): Promise<ClassificationResult> {
  if (!apiKey) {
    return classifyWithKeywords(ticket);
  }

  try {
    const categoryList = CATEGORY_TEMPLATES.map((t) => `- ${t.id}: ${t.label}`).join("\n");

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 300,
        tools: [CLASSIFY_TOOL],
        tool_choice: { type: "tool", name: "classify_ticket" },
        messages: [
          {
            role: "user",
            content:
              `Categories:\n${categoryList}\n\n` +
              `Ticket subject: ${ticket.subject}\n` +
              `Ticket description: ${ticket.description}\n\n` +
              `Pick the best-fitting category_id.`,
          },
        ],
      }),
    });

    if (!res.ok) throw new Error(`Anthropic API error: ${res.status}`);

    const data = await res.json<{
      content: Array<{ type: string; input?: Record<string, unknown> }>;
    }>();

    const toolUse = data.content.find((block) => block.type === "tool_use");
    const categoryId = toolUse?.input?.category_id as string | undefined;
    const confidence = (toolUse?.input?.confidence as number | undefined) ?? 0.5;

    const template =
      CATEGORY_TEMPLATES.find((t) => t.id === categoryId) ?? FALLBACK_TEMPLATE;

    const base = classifyWithKeywords(ticket); // reuse severity/tag/response logic for the matched template
    return {
      ...base,
      categoryId: template.id,
      categoryLabel: template.label,
      confidence,
    };
  } catch (err) {
    log("warn", "LLM classification failed, falling back to keyword classifier", {
      error: String(err),
      ticketId: ticket.id,
    });
    return classifyWithKeywords(ticket);
  }
}
