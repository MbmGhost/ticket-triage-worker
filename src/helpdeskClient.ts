import type { ClassificationResult, Env } from "./types";

/**
 * Thin client for updating a ticket and posting a private note back
 * to the help desk platform. Written against a Freshdesk-style REST API
 * (PUT /tickets/:id, POST /tickets/:id/notes) but kept generic so it
 * can be pointed at any similar platform.
 */
export class HelpdeskClient {
  constructor(private env: Env) {}

  private authHeader(): string {
    return "Basic " + btoa(`${this.env.HELPDESK_API_KEY}:X`);
  }

  async applyClassification(ticketId: string, result: ClassificationResult): Promise<void> {
    await this.updateTicket(ticketId, result);
    await this.postPrivateNote(ticketId, result.suggestedResponse);
  }

  /**
   * Checks whether this ticket already has a triage note from this
   * service, so a duplicate webhook delivery (help desk platforms
   * commonly retry) doesn't post a second note or re-classify.
   */
  async hasExistingTriageNote(ticketId: string): Promise<boolean> {
    const url = `https://${this.env.HELPDESK_DOMAIN}/api/v2/tickets/${ticketId}/conversations`;
    const res = await fetch(url, {
      headers: { Authorization: this.authHeader() },
    });

    if (!res.ok) {
      // If we can't check, err on the side of processing rather than
      // silently dropping a ticket.
      return false;
    }

    const conversations = await res.json<Array<{ body_text?: string; private?: boolean }>>();
    return conversations.some(
      (c) => c.private && c.body_text?.includes("Draft generated for ticket")
    );
  }

  private async updateTicket(ticketId: string, result: ClassificationResult): Promise<void> {
    const url = `https://${this.env.HELPDESK_DOMAIN}/api/v2/tickets/${ticketId}`;
    const res = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: this.authHeader(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        priority: severityToPriority(result.severity),
        tags: result.tags,
      }),
    });

    if (!res.ok) {
      throw new Error(`Failed to update ticket ${ticketId}: ${res.status} ${await res.text()}`);
    }
  }

  private async postPrivateNote(ticketId: string, body: string): Promise<void> {
    const url = `https://${this.env.HELPDESK_DOMAIN}/api/v2/tickets/${ticketId}/notes`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: this.authHeader(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ body, private: true }),
    });

    if (!res.ok) {
      throw new Error(`Failed to post note on ticket ${ticketId}: ${res.status} ${await res.text()}`);
    }
  }
}

function severityToPriority(severity: string): number {
  // Maps to a typical 1-4 help desk priority scale (Low..Urgent)
  switch (severity) {
    case "critical":
      return 4;
    case "high":
      return 3;
    case "normal":
      return 2;
    default:
      return 1;
  }
}
