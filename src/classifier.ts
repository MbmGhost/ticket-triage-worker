import { CATEGORY_TEMPLATES, FALLBACK_TEMPLATE } from "./templates";
import type { ClassificationResult, IncomingTicket, Severity } from "./types";

const SEVERITY_WEIGHT: Record<Severity, number> = {
  critical: 4,
  high: 3,
  normal: 2,
  low: 1,
};

/**
 * Simple, explainable keyword-overlap scorer used for the demo build.
 * A production version would swap this for an LLM classification call
 * (see draftResponse() below for where that hook would live) while
 * keeping the same category template / tagging / severity contract.
 */
export function classifyTicket(ticket: IncomingTicket): ClassificationResult {
  const text = `${ticket.subject} ${ticket.description}`.toLowerCase();

  let best = FALLBACK_TEMPLATE;
  let bestScore = 0;

  for (const template of CATEGORY_TEMPLATES) {
    const matches = template.keywords.filter((kw) => text.includes(kw.toLowerCase()));
    if (matches.length > bestScore) {
      bestScore = matches.length;
      best = template;
    }
  }

  const confidence = bestScore === 0 ? 0.3 : Math.min(0.95, 0.5 + bestScore * 0.15);
  const severity = best.defaultSeverity;
  const respondNow = SEVERITY_WEIGHT[severity] >= SEVERITY_WEIGHT.high;

  return {
    categoryId: best.id,
    categoryLabel: best.label,
    severity,
    respondNow,
    tags: best.tags,
    confidence,
    suggestedResponse: draftResponse(ticket, best.responseTemplate),
  };
}

/**
 * Builds the suggested response draft that gets posted as a private note.
 * Demo version does light templating; swap the body for an LLM call
 * (e.g. using env.LLM_API_KEY) to generate a fully personalized draft
 * grounded in the ticket text.
 */
function draftResponse(ticket: IncomingTicket, template: string): string {
  return `Hi there,\n\n${template}\n\n(Draft generated for ticket #${ticket.id} \u2014 please review before sending.)`;
}
