import type { User as ClerkUser } from "@clerk/nextjs/server";

export interface ExtractedClerkProfile {
  clerkId: string;
  email: string | null;
  isEmailVerified: boolean;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
}

export function extractClerkProfile(
  user: Pick<
    ClerkUser,
    | "id"
    | "firstName"
    | "lastName"
    | "primaryEmailAddressId"
    | "emailAddresses"
    | "primaryPhoneNumberId"
    | "phoneNumbers"
  >,
): ExtractedClerkProfile {
  const emailAddresses = user.emailAddresses ?? [];
  const primaryEmailObj =
    emailAddresses.find((addr) => addr.id === user.primaryEmailAddressId) ??
    emailAddresses[0];
  const rawEmail = primaryEmailObj?.emailAddress ?? null;
  const email = rawEmail ? rawEmail.trim().toLowerCase() : null;
  const isEmailVerified = primaryEmailObj?.verification?.status === "verified";

  const phoneNumbers = user.phoneNumbers ?? [];
  const primaryPhoneObj = phoneNumbers.find(
    (phone) => phone.id === user.primaryPhoneNumberId,
  );
  const rawPhone =
    primaryPhoneObj?.phoneNumber ?? phoneNumbers[0]?.phoneNumber ?? null;
  const phone = rawPhone ? rawPhone.trim() : null;

  return {
    clerkId: user.id,
    email,
    isEmailVerified,
    firstName: user.firstName?.trim() || null,
    lastName: user.lastName?.trim() || null,
    phone,
  };
}
