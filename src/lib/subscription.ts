export type PlanTier = "free" | "basic" | "pro";

type HasPlanFn = (params: {
  plan: `user:${string}` | `org:${string}`;
}) => boolean;

const PRO_PLAN_VALUES = new Set(["pro", "ai_pro", "ai-pro", "ai pro"]);
const BASIC_PLAN_VALUES = new Set([
  "basic",
  "ai_basic",
  "ai-basic",
  "ai basic",
]);

function normalizePlanName(value: unknown): PlanTier | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  if (PRO_PLAN_VALUES.has(normalized)) return "pro";
  if (BASIC_PLAN_VALUES.has(normalized)) return "basic";
  if (normalized === "free" || normalized === "simple") return "free";
  return null;
}

export function getUserPlanTier(options: {
  has?: HasPlanFn;
  publicMetadata?: Record<string, unknown> | null;
}): PlanTier {
  const { has, publicMetadata } = options;

  if (has) {
    if (
      has({ plan: "user:ai_pro" }) ||
      has({ plan: "user:pro" }) ||
      has({ plan: "ai_pro" as `user:${string}` }) ||
      has({ plan: "pro" as `user:${string}` })
    ) {
      return "pro";
    }
    if (
      has({ plan: "user:ai_basic" }) ||
      has({ plan: "user:basic" }) ||
      has({ plan: "ai_basic" as `user:${string}` }) ||
      has({ plan: "basic" as `user:${string}` })
    ) {
      return "basic";
    }
  }

  const metadataPlan = normalizePlanName(publicMetadata?.plan);
  if (metadataPlan) {
    return metadataPlan;
  }

  return "free";
}

export function canAccessVoiceAgent(planTier: PlanTier): boolean {
  return planTier === "pro";
}

export function getPlanDisplayName(planTier: PlanTier): string {
  switch (planTier) {
    case "pro":
      return "AI Pro";
    case "basic":
      return "AI Basic";
    default:
      return "Free Plan";
  }
}
