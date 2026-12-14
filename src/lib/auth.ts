import { currentUser } from "@clerk/nextjs/server";

export function isAdminEmail(email: string | null | undefined): boolean {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || !email) return false;
  return email.trim().toLowerCase() === adminEmail;
}

export function getClerkUserPrimaryEmail(
  user: Awaited<ReturnType<typeof currentUser>>,
): string | null {
  if (!user) return null;
  const primary = user.emailAddresses.find(
    (addr) => addr.id === user.primaryEmailAddressId,
  );
  return primary?.emailAddress ?? user.emailAddresses[0]?.emailAddress ?? null;
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const user = await currentUser();
  if (!user) return false;
  const email = getClerkUserPrimaryEmail(user);
  return isAdminEmail(email);
}

export async function requireAuthenticatedUser() {
  const user = await currentUser();
  if (!user) {
    throw new Error("Authentication required. Please sign in to continue.");
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireAuthenticatedUser();
  const email = getClerkUserPrimaryEmail(user);
  if (!isAdminEmail(email)) {
    throw new Error("Unauthorized: Administrator access is required.");
  }
  return user;
}
