import type { ReportReason } from "@/lib/api/types";

export const REASONS: Record<ReportReason, string> = {
  spam: "Spam or advertising",
  secrets: "Exposed secrets or personal data",
  harmful: "Malicious or harmful content",
  copyright: "Copyright infringement",
  other: "Something else",
};
