import type { CategoryTemplate } from "./types";

/**
 * Demo category set. In a real deployment these would be tuned to the
 * product's actual support categories and loaded from config/storage
 * instead of hardcoded here.
 */
export const CATEGORY_TEMPLATES: CategoryTemplate[] = [
  {
    id: "outage",
    label: "Service Outage",
    keywords: ["down", "outage", "can't access", "500 error", "not loading", "unreachable"],
    defaultSeverity: "critical",
    tags: ["outage", "needs-immediate-response"],
    responseTemplate:
      "Thanks for the report \u2014 we're looking into this outage right away. " +
      "We'll follow up with a status update shortly.",
  },
  {
    id: "billing",
    label: "Billing / Payment Issue",
    keywords: ["invoice", "charged", "billing", "refund", "payment failed", "subscription"],
    defaultSeverity: "high",
    tags: ["billing"],
    responseTemplate:
      "Thanks for flagging this billing issue. We're reviewing your account details now " +
      "and will get back to you with next steps.",
  },
  {
    id: "bug",
    label: "Bug Report",
    keywords: ["bug", "error", "broken", "doesn't work", "unexpected behavior", "crash"],
    defaultSeverity: "normal",
    tags: ["bug"],
    responseTemplate:
      "Thanks for the detailed report. We've logged this for our engineering team to " +
      "investigate and will update you once we know more.",
  },
  {
    id: "how-to",
    label: "How-To / General Question",
    keywords: ["how do i", "how can i", "where is", "is it possible", "question about"],
    defaultSeverity: "low",
    tags: ["question"],
    responseTemplate:
      "Happy to help with this \u2014 here's some guidance on how to do that:",
  },
  {
    id: "feature-request",
    label: "Feature Request",
    keywords: ["feature request", "would be great if", "suggestion", "could you add"],
    defaultSeverity: "low",
    tags: ["feature-request"],
    responseTemplate:
      "Thanks for the suggestion! We've passed this along to our product team for consideration.",
  },
  {
    id: "login",
    label: "Login / Access Issue",
    keywords: ["can't log in", "cant log in", "locked out", "password reset", "2fa", "mfa", "sso"],
    defaultSeverity: "high",
    tags: ["access"],
    responseTemplate:
      "Sorry for the trouble getting in. We're checking your account access now and will follow up shortly.",
  },
  {
    id: "performance",
    label: "Performance / Slowness",
    keywords: ["slow", "lagging", "timeout", "taking forever", "performance issue"],
    defaultSeverity: "normal",
    tags: ["performance"],
    responseTemplate:
      "Thanks for the report on the slowdown. We're looking into what might be causing it on our end.",
  },
  {
    id: "integration",
    label: "Integration Problem",
    keywords: ["integration", "webhook failing", "api error", "sync failed", "third-party"],
    defaultSeverity: "normal",
    tags: ["integration"],
    responseTemplate:
      "Thanks for the details on the integration issue. We're reviewing the logs on our side now.",
  },
  {
    id: "data-export",
    label: "Data Export / Migration",
    keywords: ["export", "migrate", "csv", "bulk download", "data dump"],
    defaultSeverity: "low",
    tags: ["data"],
    responseTemplate:
      "Happy to help you get your data exported. Here's how that works:",
  },
  {
    id: "security",
    label: "Security Concern",
    keywords: ["security", "vulnerability", "unauthorized access", "suspicious login", "phishing"],
    defaultSeverity: "critical",
    tags: ["security", "needs-immediate-response"],
    responseTemplate:
      "Thank you for flagging this — security reports are treated as top priority. We're investigating right away.",
  },
];

export const FALLBACK_TEMPLATE: CategoryTemplate = {
  id: "uncategorized",
  label: "Uncategorized",
  keywords: [],
  defaultSeverity: "normal",
  tags: ["needs-manual-review"],
  responseTemplate:
    "Thanks for reaching out \u2014 a member of our team will take a look and respond shortly.",
};
