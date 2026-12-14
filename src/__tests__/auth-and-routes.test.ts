import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAuth = vi.fn();
const mockCurrentUser = vi.fn();
const mockRedirect = vi.fn((url: string) => {
  throw new Error(`NEXT_REDIRECT:${url}`);
});
const mockSyncUser = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
  currentUser: mockCurrentUser,
}));

vi.mock("@clerk/nextjs", () => ({
  SignInButton: ({ children }: { children: unknown }) => children,
}));

vi.mock("next/navigation", () => ({
  redirect: mockRedirect,
}));

vi.mock("@/lib/actions/users", () => ({
  syncUser: mockSyncUser,
}));

vi.mock("@/app/admin/AdminDashboardClient", () => ({
  default: function MockAdminDashboardClient() {
    return null;
  },
}));

vi.mock("@/components/dashboard/DashboardClient", () => ({
  default: function MockDashboardClient() {
    return null;
  },
}));

vi.mock("@/components/landing/Header", () => ({ default: () => null }));
vi.mock("@/components/landing/Hero", () => ({ default: () => null }));
vi.mock("@/components/landing/HowItWorks", () => ({ default: () => null }));
vi.mock("@/components/landing/WhatToAsk", () => ({ default: () => null }));
vi.mock("@/components/landing/PricingSection", () => ({ default: () => null }));
vi.mock("@/components/landing/CTA", () => ({ default: () => null }));
vi.mock("@/components/landing/Footer", () => ({ default: () => null }));

describe("Route authorization & redirects", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_EMAIL = "admin@dentwise.test";
  });

  it("redirects unauthenticated users from /admin to /", async () => {
    mockCurrentUser.mockResolvedValue(null);
    const { default: AdminPage } = await import("@/app/admin/page");

    await expect(AdminPage()).rejects.toThrow("NEXT_REDIRECT:/");
  });

  it("redirects non-admin users from /admin to /dashboard", async () => {
    mockCurrentUser.mockResolvedValue({
      id: "user_1",
      primaryEmailAddressId: "em_1",
      emailAddresses: [{ id: "em_1", emailAddress: "patient@dentwise.test" }],
    });
    const { default: AdminPage } = await import("@/app/admin/page");

    await expect(AdminPage()).rejects.toThrow("NEXT_REDIRECT:/dashboard");
  });

  it("renders AdminDashboardClient when email matches ADMIN_EMAIL case-insensitively", async () => {
    mockCurrentUser.mockResolvedValue({
      id: "user_admin",
      primaryEmailAddressId: "em_admin",
      emailAddresses: [{ id: "em_admin", emailAddress: "Admin@DentWise.test" }],
    });
    const { default: AdminPage } = await import("@/app/admin/page");

    const result = await AdminPage();
    expect(result).toBeTruthy();
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it("redirects signed-in users on landing page / to /dashboard", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk_123" });
    const { default: Home } = await import("@/app/page");

    await expect(Home()).rejects.toThrow("NEXT_REDIRECT:/dashboard");
  });

  it("renders landing page / for signed-out visitors", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    const { default: Home } = await import("@/app/page");

    const result = await Home();
    expect(result).toBeTruthy();
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it("blocks /dashboard data access for unauthenticated users", async () => {
    mockCurrentUser.mockResolvedValue(null);
    const { default: DashboardPage } = await import("@/app/dashboard/page");

    const result = await DashboardPage();
    expect(result).toBeTruthy();
    expect(mockSyncUser).not.toHaveBeenCalled();
  });

  it("synchronizes user and renders dashboard when authenticated", async () => {
    mockCurrentUser.mockResolvedValue({ id: "clerk_patient" });
    mockSyncUser.mockResolvedValue({ id: "db_user_1" });
    const { default: DashboardPage } = await import("@/app/dashboard/page");

    const result = await DashboardPage();
    expect(result).toBeTruthy();
    expect(mockSyncUser).toHaveBeenCalledTimes(1);
  });
});
