import { Hono } from "hono";
import { classifyWithLLM } from "./llmClassifier";
import { HelpdeskClient } from "./helpdeskClient";
import { checkRateLimit } from "./rateLimit";
import { log } from "./logger";
import type { Env, IncomingTicket } from "./types";

const app = new Hono<{ Bindings: Env }>();

app.get("/", (c) => c.text("Ticket triage worker is running."));

/**
 * Webhook target for "ticket created" events from the help desk platform.
 *
 * Flow: verify shared secret -> rate limit -> skip if already processed
 * (duplicate webhook delivery) -> classify -> write priority/tags/note
 * back to the help desk.
 */
app.post("/webhook/ticket-created", async (c) => {
  const secret = c.req.header("x-webhook-secret");
  if (secret !== c.env.WEBHOOK_SHARED_SECRET) {
    return c.json({ error: "unauthorized" }, 401);
  }

  const payload = await c.req.json<IncomingTicket>();

  const rateLimit = await checkRateLimit(c.env as any, payload.requesterEmail);
  if (!rateLimit.allowed) {
    log("warn", "rate limit exceeded", { requester: payload.requesterEmail });
    return c.json({ error: "rate_limited" }, 429);
  }

  const client = new HelpdeskClient(c.env);

  const alreadyProcessed = await client.hasExistingTriageNote(payload.id);
  if (alreadyProcessed) {
    log("info", "skipping duplicate webhook delivery", { ticketId: payload.id });
    return c.json({ ticketId: payload.id, skipped: "duplicate" });
  }

  const result = await classifyWithLLM(payload, c.env.LLM_API_KEY);

  // Low confidence: don't touch priority, just flag for human review.
  if (result.confidence < 0.5) {
    result.tags = ["needs-manual-review"];
    log("info", "low confidence classification, leaving priority unchanged", {
      ticketId: payload.id,
      confidence: result.confidence,
    });
  }

  await client.applyClassification(payload.id, result);
  log("info", "ticket classified", {
    ticketId: payload.id,
    category: result.categoryId,
    severity: result.severity,
    confidence: result.confidence,
  });

  return c.json({ ticketId: payload.id, ...result });
});

/**
 * Classification-only endpoint (no help desk write-back) — handy for
 * demos, testing, and for the sample UI to call directly.
 */
app.post("/classify", async (c) => {
  const payload = await c.req.json<IncomingTicket>();
  const result = await classifyWithLLM(payload, c.env.LLM_API_KEY);
  return c.json(result);
});

export default app;
