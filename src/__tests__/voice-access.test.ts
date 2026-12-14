import { beforeEach, describe, expect, it, vi } from "vitest";
import { canAccessVoiceAgent, getUserPlanTier } from "@/lib/subscription";

const mockCurrentUser = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  currentUser: mockCurrentUser,
}));

vi.mock("@clerk/nextjs", () => ({
  SignInButton: ({ children }: { children: unknown }) => children,
}));

vi.mock("@/components/voice/VoiceConsultationClient", () => ({
  default: function MockVoiceConsultationClient(props: {
    vapiPublicKey: string;
    assistantId: string;
  }) {
    return props;
  },
}));

describe("Voice agent access and Vapi config", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_VAPI_API_ID = "vapi_test_key";
    process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID = "vapi_test_assistant";
  });

  it("allows any signed-in user to access /voice regardless of plan tier", async () => {
    const { default: VoicePage } = await import("@/app/voice/page");

    for (const plan of [undefined, "free", "simple", "ai_basic", "pro"]) {
      mockCurrentUser.mockResolvedValue({
        id: `user_${plan ?? "none"}`,
        firstName: "Sam",
        publicMetadata: plan ? { plan } : {},
      });

      const element = (await VoicePage()) as {
        type: { name: string };
        props: { vapiPublicKey: string; assistantId: string };
      };
      expect(element.type.name).toBe("MockVoiceConsultationClient");
      expect(element.props.vapiPublicKey).toBe("vapi_test_key");
      expect(element.props.assistantId).toBe("vapi_test_assistant");
    }
  });

  it("retains subscription tier detection helpers for future gating", () => {
    expect(canAccessVoiceAgent(getUserPlanTier({}))).toBe(false);
    expect(
      canAccessVoiceAgent(
        getUserPlanTier({ publicMetadata: { plan: "ai_basic" } }),
      ),
    ).toBe(false);
    expect(
      canAccessVoiceAgent(getUserPlanTier({ publicMetadata: { plan: "pro" } })),
    ).toBe(true);
  });

  it("validates Vapi config helper from vapi.ts", async () => {
    const { isVapiConfigured, createVapiClient } = await import("@/lib/vapi");

    expect(isVapiConfigured("key_123", "assistant_123")).toBe(true);
    expect(isVapiConfigured("", "assistant_123")).toBe(false);
    expect(isVapiConfigured("key_123", "")).toBe(false);
    expect(() => createVapiClient("")).toThrow("Vapi API key is missing");
  });
});
