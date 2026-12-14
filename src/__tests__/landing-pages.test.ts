import { describe, expect, it, vi } from "vitest";

vi.mock("@clerk/nextjs", () => ({
  SignInButton: ({ children }: { children: unknown }) => children,
  SignUpButton: ({ children }: { children: unknown }) => children,
  UserButton: () => null,
  useUser: () => ({ isSignedIn: false }),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

vi.mock("next/image", () => ({
  default: () => null,
}));

vi.mock("next/link", () => ({
  default: ({ children }: { children: unknown }) => children,
}));

describe("Landing marketing pages", () => {
  it("renders HowItWorksPage, PricingPage, and AboutPage cleanly", async () => {
    const { default: HowItWorksPage } = await import("@/app/how-it-works/page");
    const { default: PricingPage } = await import("@/app/pricing/page");
    const { default: AboutPage } = await import("@/app/about/page");

    expect(HowItWorksPage()).toBeTruthy();
    expect(PricingPage()).toBeTruthy();
    expect(AboutPage()).toBeTruthy();
  });
});
