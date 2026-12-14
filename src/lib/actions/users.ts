"use server";

import { currentUser } from "@clerk/nextjs/server";
import { Prisma } from "../../../generated/prisma/client";
import { prisma } from "../prisma";
import { extractClerkProfile } from "../user-sync-utils";

function isUniqueConstraintOn(
  error: Prisma.PrismaClientKnownRequestError,
  field: string,
): boolean {
  const target = error.meta?.target;
  if (Array.isArray(target)) {
    return target.includes(field);
  }
  if (typeof target === "string") {
    return target.includes(field);
  }
  return false;
}

export async function syncUser() {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const profile = extractClerkProfile(clerkUser);

  if (!profile.email) {
    console.warn(
      "Skipping database user synchronization because Clerk user has no primary email address.",
    );
    return null;
  }

  const email = profile.email;

  try {
    const [existingByClerkId, emailOwner] = await Promise.all([
      prisma.user.findUnique({
        where: { clerkId: profile.clerkId },
        select: { id: true },
      }),
      prisma.user.findFirst({
        where: {
          email: { equals: email, mode: "insensitive" },
        },
        select: { id: true, clerkId: true },
      }),
    ]);

    if (emailOwner && emailOwner.clerkId !== profile.clerkId) {
      // If the user recreated their Clerk account (no row for new clerkId yet)
      // and Clerk verified ownership of this email, re-link the existing user row.
      if (!existingByClerkId && profile.isEmailVerified) {
        return prisma.user.update({
          where: { id: emailOwner.id },
          data: {
            clerkId: profile.clerkId,
            email,
            firstName: profile.firstName,
            lastName: profile.lastName,
            phone: profile.phone,
          },
        });
      }

      throw new Error(
        "An account with this email address is already linked to another user.",
      );
    }

    const dbUser = await prisma.user.upsert({
      where: { clerkId: profile.clerkId },
      create: {
        clerkId: profile.clerkId,
        email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
      },
      update: {
        email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
      },
    });

    return dbUser;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        if (isUniqueConstraintOn(error, "email")) {
          throw new Error(
            "An account with this email address is already linked to another user.",
          );
        }

        // Concurrent first-visit race on clerkId: fetch the winning row and sync fields
        const existing = await prisma.user.findUnique({
          where: { clerkId: profile.clerkId },
        });
        if (existing) {
          return prisma.user.update({
            where: { clerkId: profile.clerkId },
            data: {
              email,
              firstName: profile.firstName,
              lastName: profile.lastName,
              phone: profile.phone,
            },
          });
        }
      }
    }

    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Failed to synchronize user profile.");
  }
}

export async function syncUserSafe() {
  try {
    const user = await syncUser();
    return { ok: true as const, user };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof Error
          ? error.message
          : "Failed to synchronize user profile.",
    };
  }
}
