import { beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "../../generated/prisma/client";

const mockCurrentUser = vi.fn();
const mockUserFindFirst = vi.fn();
const mockUserFindUnique = vi.fn();
const mockUserUpsert = vi.fn();
const mockUserUpdate = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  currentUser: mockCurrentUser,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findFirst: mockUserFindFirst,
      findUnique: mockUserFindUnique,
      upsert: mockUserUpsert,
      update: mockUserUpdate,
    },
  },
}));

describe("User synchronization hardening", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("handles missing email or optional phone without crashing", async () => {
    const { syncUser } = await import("@/lib/actions/users");

    mockCurrentUser.mockResolvedValue(null);
    await expect(syncUser()).resolves.toBeNull();

    // Missing email addresses
    mockCurrentUser.mockResolvedValue({
      id: "clerk_no_email",
      firstName: "No",
      lastName: "Email",
      primaryEmailAddressId: null,
      emailAddresses: [],
      primaryPhoneNumberId: null,
      phoneNumbers: [],
    });
    await expect(syncUser()).resolves.toBeNull();
    expect(mockUserUpsert).not.toHaveBeenCalled();

    // Present email, missing phone
    mockCurrentUser.mockResolvedValue({
      id: "clerk_no_phone",
      firstName: "Sam",
      lastName: null,
      primaryEmailAddressId: "e1",
      emailAddresses: [
        {
          id: "e1",
          emailAddress: "Sam@Example.com",
          verification: { status: "verified" },
        },
      ],
      primaryPhoneNumberId: null,
      phoneNumbers: [],
    });
    mockUserFindUnique.mockResolvedValue(null);
    mockUserFindFirst.mockResolvedValue(null);
    mockUserUpsert.mockResolvedValue({
      id: "db_1",
      clerkId: "clerk_no_phone",
      email: "sam@example.com",
      firstName: "Sam",
      lastName: null,
      phone: null,
    });

    const result = await syncUser();
    expect(result?.email).toBe("sam@example.com");
    expect(result?.phone).toBeNull();
  });

  it("re-links verified email when Clerk ID changed and rejects unverified or conflicting accounts", async () => {
    const { syncUser, syncUserSafe } = await import("@/lib/actions/users");

    // Case 1: Recreated Clerk account with verified email -> re-links cleanly
    mockCurrentUser.mockResolvedValue({
      id: "clerk_recreated",
      firstName: "Alex",
      lastName: "Taylor",
      primaryEmailAddressId: "e1",
      emailAddresses: [
        {
          id: "e1",
          emailAddress: "alex@example.com",
          verification: { status: "verified" },
        },
      ],
      primaryPhoneNumberId: null,
      phoneNumbers: [],
    });
    mockUserFindUnique.mockResolvedValue(null);
    mockUserFindFirst.mockResolvedValue({
      id: "db_existing",
      clerkId: "clerk_old",
    });
    mockUserUpdate.mockResolvedValue({
      id: "db_existing",
      clerkId: "clerk_recreated",
      email: "alex@example.com",
      firstName: "Alex",
      lastName: "Taylor",
      phone: null,
    });

    const relinked = await syncUser();
    expect(relinked?.clerkId).toBe("clerk_recreated");
    expect(mockUserUpdate).toHaveBeenCalledWith({
      where: { id: "db_existing" },
      data: {
        clerkId: "clerk_recreated",
        email: "alex@example.com",
        firstName: "Alex",
        lastName: "Taylor",
        phone: null,
      },
    });

    // Case 2: Existing clerkId user trying to take another user's email -> conflict
    mockUserFindUnique.mockResolvedValue({ id: "db_current" });
    mockUserFindFirst.mockResolvedValue({
      id: "db_existing",
      clerkId: "clerk_other",
    });

    await expect(syncUser()).rejects.toThrow("already linked to another user");
    await expect(syncUserSafe()).resolves.toEqual({
      ok: false,
      error:
        "An account with this email address is already linked to another user.",
    });
  });

  it("updates changed profile fields via upsert and recovers from concurrent P2002 clerkId race", async () => {
    const { syncUser } = await import("@/lib/actions/users");

    mockCurrentUser.mockResolvedValue({
      id: "clerk_race",
      firstName: "Alex",
      lastName: "Updated",
      primaryEmailAddressId: "e1",
      emailAddresses: [
        {
          id: "e1",
          emailAddress: "alex@example.com",
          verification: { status: "verified" },
        },
      ],
      primaryPhoneNumberId: "p1",
      phoneNumbers: [{ id: "p1", phoneNumber: "+1-555-9999" }],
    });
    mockUserFindUnique.mockResolvedValueOnce(null);
    mockUserFindFirst.mockResolvedValue(null);

    const raceError = new Prisma.PrismaClientKnownRequestError(
      "Unique failed",
      {
        code: "P2002",
        clientVersion: "7.10.1",
        meta: { target: ["clerkId"] },
      },
    );
    mockUserUpsert.mockRejectedValueOnce(raceError);
    mockUserFindUnique.mockResolvedValueOnce({
      id: "db_race",
      clerkId: "clerk_race",
    });
    mockUserUpdate.mockResolvedValue({
      id: "db_race",
      clerkId: "clerk_race",
      email: "alex@example.com",
      firstName: "Alex",
      lastName: "Updated",
      phone: "+1-555-9999",
    });

    const synced = await syncUser();
    expect(synced?.lastName).toBe("Updated");
    expect(mockUserUpdate).toHaveBeenCalledWith({
      where: { clerkId: "clerk_race" },
      data: {
        email: "alex@example.com",
        firstName: "Alex",
        lastName: "Updated",
        phone: "+1-555-9999",
      },
    });
  });
});
