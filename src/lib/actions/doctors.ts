"use server";

import { revalidatePath } from "next/cache";
import { Gender, Prisma } from "../../../generated/prisma/client";
import { requireAdmin } from "../auth";
import { prisma } from "../prisma";

export interface CreateDoctorInput {
  name: string;
  email: string;
  phone: string;
  speciality: string;
  bio?: string | null;
  imageUrl?: string | null;
  gender: Gender;
  isActive?: boolean;
}

export interface UpdateDoctorInput {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  speciality?: string;
  bio?: string | null;
  imageUrl?: string | null;
  gender?: Gender;
  isActive?: boolean;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateGender(gender: unknown): Gender {
  if (gender !== Gender.MALE && gender !== Gender.FEMALE) {
    throw new Error("Please select a valid gender (Male or Female).");
  }
  return gender;
}

function validateImageUrl(imageUrl: string | null | undefined): string {
  const trimmed = imageUrl?.trim() ?? "";
  if (!trimmed) return "";
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  throw new Error("Image URL must be a valid relative path or http(s) URL.");
}

function validateDoctorFields(input: {
  name: string;
  email: string;
  phone: string;
  speciality: string;
  gender: Gender;
  bio?: string | null;
  imageUrl?: string | null;
}) {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  const speciality = input.speciality.trim();
  const bio = input.bio?.trim() || null;
  const imageUrl = validateImageUrl(input.imageUrl);
  const gender = validateGender(input.gender);

  if (name.length < 2) {
    throw new Error("Doctor name must be at least 2 characters.");
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new Error("Please enter a valid email address.");
  }
  if (phone.length < 7) {
    throw new Error("Please enter a valid phone number.");
  }
  if (speciality.length < 2) {
    throw new Error("Speciality must be at least 2 characters.");
  }

  return { name, email, phone, speciality, bio, imageUrl, gender };
}

function mapDoctorError(error: unknown, fallbackMessage: string): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new Error("A doctor with this email address already exists.");
    }
    if (error.code === "P2025") {
      throw new Error("Doctor record was not found.");
    }
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error(fallbackMessage);
}

export async function getDoctors() {
  try {
    const doctors = await prisma.doctor.findMany({
      include: {
        _count: { select: { appointments: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return doctors.map((doctor) => ({
      ...doctor,
      appointmentsCount: doctor._count.appointments,
    }));
  } catch (error) {
    console.error("Error fetching doctors:", error);
    throw new Error("Failed to fetch doctors.");
  }
}

export async function getActiveDoctors() {
  try {
    const doctors = await prisma.doctor.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { appointments: true } },
      },
      orderBy: { name: "asc" },
    });

    return doctors.map((doctor) => ({
      ...doctor,
      appointmentsCount: doctor._count.appointments,
    }));
  } catch (error) {
    console.error("Error fetching active doctors:", error);
    throw new Error("Failed to fetch available doctors.");
  }
}

export async function createDoctor(input: CreateDoctorInput) {
  await requireAdmin();

  const validated = validateDoctorFields({
    name: input.name ?? "",
    email: input.email ?? "",
    phone: input.phone ?? "",
    speciality: input.speciality ?? "",
    bio: input.bio,
    imageUrl: input.imageUrl,
    gender: input.gender,
  });

  try {
    const existing = await prisma.doctor.findFirst({
      where: { email: { equals: validated.email, mode: "insensitive" } },
      select: { id: true },
    });

    if (existing) {
      throw new Error("A doctor with this email address already exists.");
    }

    const data: Prisma.DoctorCreateInput = {
      name: validated.name,
      email: validated.email,
      phone: validated.phone,
      speciality: validated.speciality,
      bio: validated.bio,
      imageUrl: validated.imageUrl,
      gender: validated.gender,
      isActive: input.isActive ?? true,
    };

    const doctor = await prisma.doctor.create({
      data,
      include: {
        _count: { select: { appointments: true } },
      },
    });

    revalidatePath("/admin");
    revalidatePath("/dashboard");
    revalidatePath("/appointments");

    return {
      ...doctor,
      appointmentsCount: doctor._count.appointments,
    };
  } catch (error) {
    mapDoctorError(error, "Failed to create doctor.");
  }
}

export async function updateDoctor(input: UpdateDoctorInput) {
  await requireAdmin();

  const id = input.id?.trim();
  if (!id) {
    throw new Error("Doctor ID is required.");
  }

  try {
    const existingDoctor = await prisma.doctor.findUnique({
      where: { id },
    });

    if (!existingDoctor) {
      throw new Error("Doctor record was not found.");
    }

    const validated = validateDoctorFields({
      name: input.name ?? existingDoctor.name,
      email: input.email ?? existingDoctor.email,
      phone: input.phone ?? existingDoctor.phone,
      speciality: input.speciality ?? existingDoctor.speciality,
      bio: input.bio !== undefined ? input.bio : existingDoctor.bio,
      imageUrl:
        input.imageUrl !== undefined ? input.imageUrl : existingDoctor.imageUrl,
      gender: input.gender ?? existingDoctor.gender,
    });

    if (validated.email !== existingDoctor.email.toLowerCase()) {
      const duplicate = await prisma.doctor.findFirst({
        where: {
          email: { equals: validated.email, mode: "insensitive" },
          NOT: { id },
        },
        select: { id: true },
      });
      if (duplicate) {
        throw new Error("A doctor with this email address already exists.");
      }
    }

    const data: Prisma.DoctorUpdateInput = {
      name: validated.name,
      email: validated.email,
      phone: validated.phone,
      speciality: validated.speciality,
      bio: validated.bio,
      imageUrl: validated.imageUrl,
      gender: validated.gender,
      ...(typeof input.isActive === "boolean"
        ? { isActive: input.isActive }
        : {}),
    };

    const updated = await prisma.doctor.update({
      where: { id },
      data,
      include: {
        _count: { select: { appointments: true } },
      },
    });

    revalidatePath("/admin");
    revalidatePath("/dashboard");
    revalidatePath("/appointments");

    return {
      ...updated,
      appointmentsCount: updated._count.appointments,
    };
  } catch (error) {
    mapDoctorError(error, "Failed to update doctor.");
  }
}

export async function setDoctorActiveStatus(input: {
  id: string;
  isActive: boolean;
}) {
  await requireAdmin();

  const id = input.id?.trim();
  if (!id) {
    throw new Error("Doctor ID is required.");
  }

  try {
    const updated = await prisma.doctor.update({
      where: { id },
      data: { isActive: Boolean(input.isActive) },
      include: {
        _count: { select: { appointments: true } },
      },
    });

    revalidatePath("/admin");
    revalidatePath("/dashboard");
    revalidatePath("/appointments");

    return {
      ...updated,
      appointmentsCount: updated._count.appointments,
    };
  } catch (error) {
    mapDoctorError(error, "Failed to update doctor status.");
  }
}

export async function deleteDoctor(id: string) {
  await requireAdmin();

  const doctorId = id?.trim();
  if (!doctorId) {
    throw new Error("Doctor ID is required.");
  }

  try {
    const appointmentCount = await prisma.appointment.count({
      where: { doctorId },
    });

    if (appointmentCount > 0) {
      throw new Error(
        "Cannot delete a doctor who has existing appointments. Deactivate the doctor instead.",
      );
    }

    await prisma.doctor.delete({ where: { id: doctorId } });

    revalidatePath("/admin");
    revalidatePath("/dashboard");
    revalidatePath("/appointments");

    return { id: doctorId };
  } catch (error) {
    mapDoctorError(error, "Failed to delete doctor.");
  }
}
