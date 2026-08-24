export interface Env {
  HELPDESK_API_KEY: string;
  HELPDESK_DOMAIN: string;
  WEBHOOK_SHARED_SECRET: string;
  LLM_API_KEY?: string;
}

export type Severity = "critical" | "high" | "normal" | "low";

export interface IncomingTicket {
  id: string;
  subject: string;
  description: string;
  requesterEmail: string;
  createdAt: string;
}

export interface CategoryTemplate {
  id: string;
  label: string;
  /** Keywords/phrases that signal this category (simple demo heuristic) */
  keywords: string[];
  defaultSeverity: Severity;
  tags: string[];
  /** Template used to seed the suggested response draft */
  responseTemplate: string;
}

export interface ClassificationResult {
  categoryId: string;
  categoryLabel: string;
  severity: Severity;
  respondNow: boolean;
  tags: string[];
  confidence: number;
  suggestedResponse: string;
}
