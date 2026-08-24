import { describe, expect, it } from "vitest";
import { classifyTicket } from "../src/classifier";
import sampleTickets from "../mock/sample-tickets.json";
import type { IncomingTicket } from "../src/types";

describe("classifyTicket", () => {
  it("classifies an outage ticket as critical and respond-now", () => {
    const ticket = (sampleTickets as IncomingTicket[]).find((t) => t.id === "1001")!;
    const result = classifyTicket(ticket);

    expect(result.categoryId).toBe("outage");
    expect(result.severity).toBe("critical");
    expect(result.respondNow).toBe(true);
  });

  it("classifies a billing question with the billing category and tag", () => {
    const ticket = (sampleTickets as IncomingTicket[]).find((t) => t.id === "1002")!;
    const result = classifyTicket(ticket);

    expect(result.categoryId).toBe("billing");
    expect(result.tags).toContain("billing");
  });

  it("falls back to uncategorized for text matching no keywords", () => {
    const ticket: IncomingTicket = {
      id: "9999",
      subject: "asdkjfh qwoieuqwoie",
      description: "zzz zzz zzz",
      requesterEmail: "nobody@example.com",
      createdAt: new Date().toISOString(),
    };

    const result = classifyTicket(ticket);
    expect(result.categoryId).toBe("uncategorized");
    expect(result.tags).toContain("needs-manual-review");
  });

  it("includes the ticket id in the suggested response draft", () => {
    const ticket = (sampleTickets as IncomingTicket[]).find((t) => t.id === "1003")!;
    const result = classifyTicket(ticket);
    expect(result.suggestedResponse).toContain("1003");
  });
});
