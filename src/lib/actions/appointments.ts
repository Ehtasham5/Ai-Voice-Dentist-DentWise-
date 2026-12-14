"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { AppointmentStatus, Prisma } from "../../../generated/prisma/client";
import {
  formatTimeSlot,
  isDateInPast,
  isTimeSlotInPast,
  isValidClinicTimeSlot,
} from "../appointments-utils";
import { requireAdmin } from "../auth";
import { prisma } from "../prisma";
import { sendAppointmentBookingEmail } from "../resend";
import { syncUser } from "./users";

const appointmentInclude = {
  user: {
    select: {
      firstName: true,
      lastName: true,
      email: true,
    },
  },
  doctor: {
    select: {
      name: true,
      imageUrl: true,
      speciality: true,
    },
  },
} satisfies Prisma.AppointmentInclude;

type AppointmentWithRelations = Prisma.AppointmentGetPayload<{
  include: typeof appointmentInclude;
}>;

export interface TransformedAppointment {
  id: string;
  date: string;
  time: string;
  duration: number;
  status: AppointmentStatus;
  notes: string | null;
  reason: string | null;
  userId: string;
  doctorId: string;
  createdAt: Date;
  updatedAt: Date;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  doctorImageUrl: string;
  doctorSpeciality: string;
}

function transformAppointment(
  appointment: AppointmentWithRelations,
): TransformedAppointment {
  return {
    id: appointment.id,
    date: appointment.date.toISOString().split("T")[0],
    time: appointment.time,
    duration: appointment.duration,
    status: appointment.status,
    notes: appointment.notes,
    reason: appointment.reason,
    userId: appointment.userId,
    doctorId: appointment.doctorId,
    createdAt: appointment.createdAt,
    updatedAt: appointment.updatedAt,
    patientName:
      `${appointment.user.firstName || ""} ${appointment.user.lastName || ""}`.trim(),
    patientEmail: appointment.user.email,
    doctorName: appointment.doctor.name,
    doctorImageUrl: appointment.doctor.imageUrl || "",
    doctorSpeciality: appointment.doctor.speciality,
  };
}

function parseAppointmentDate(dateStr: string): { start: Date; end: Date } {
  const trimmed = dateStr.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    throw new Error("Invalid date format. Expected YYYY-MM-DD.");
  }
  const start = new Date(`${trimmed}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) {
    throw new Error("Invalid appointment date.");
  }
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { start, end };
}

function mapAppointmentError(error: unknown, fallbackMessage: string): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      throw new Error("Appointment was not found.");
    }
    if (error.code === "P2003") {
      throw new Error("Referenced user or doctor record does not exist.");
    }
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error(fallbackMessage);
}

export async function getAppointments(): Promise<TransformedAppointment[]> {
  await requireAdmin();

  try {
    const appointments = await prisma.appointment.findMany({
      include: appointmentInclude,
      orderBy: { createdAt: "desc" },
    });

    return appointments.map(transformAppointment);
  } catch (error) {
    console.error("Error fetching appointments:", error);
    mapAppointmentError(error, "Failed to fetch appointments.");
  }
}

export async function getUserAppointments(): Promise<TransformedAppointment[]> {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("You must be logged in to view appointments.");
  }

  try {
    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) {
      throw new Error(
        "User profile not found. Please ensure your account is properly set up.",
      );
    }

    const appointments = await prisma.appointment.findMany({
      where: { userId: user.id },
      include: appointmentInclude,
      orderBy: [{ date: "asc" }, { time: "asc" }],
    });

    return appointments.map(transformAppointment);
  } catch (error) {
    console.error("Error fetching user appointments:", error);
    mapAppointmentError(error, "Failed to fetch user appointments.");
  }
}

export async function getUserAppointmentStats() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("You must be authenticated to view appointment stats.");
  }

  try {
    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) {
      throw new Error("User profile not found.");
    }

    const [totalCount, completedCount] = await Promise.all([
      prisma.appointment.count({
        where: { userId: user.id },
      }),
      prisma.appointment.count({
        where: {
          userId: user.id,
          status: AppointmentStatus.COMPLETED,
        },
      }),
    ]);

    return {
      totalAppointments: totalCount,
      completedAppointments: completedCount,
    };
  } catch (error) {
    console.error("Error fetching user appointment stats:", error);
    mapAppointmentError(error, "Failed to fetch user appointment statistics.");
  }
}

export async function getBookedTimeSlots(
  doctorId: string,
  date: string,
): Promise<string[]> {
  const trimmedDoctorId = doctorId?.trim();
  if (!trimmedDoctorId || !date?.trim()) {
    return [];
  }

  try {
    const { start, end } = parseAppointmentDate(date);
    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId: trimmedDoctorId,
        date: {
          gte: start,
          lt: end,
        },
        status: {
          in: [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED],
        },
      },
      select: { time: true },
    });

    return appointments.map((appointment) => appointment.time);
  } catch (error) {
    console.error("Error fetching booked time slots:", error);
    mapAppointmentError(error, "Failed to load booked time slots.");
  }
}

export interface BookAppointmentInput {
  doctorId: string;
  date: string;
  time: string;
  reason?: string;
}

export async function bookAppointment(
  input: BookAppointmentInput,
): Promise<TransformedAppointment> {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("You must be logged in to book an appointment.");
  }

  const doctorId = input.doctorId?.trim();
  const time = input.time?.trim();
  const dateStr = input.date?.trim();
  const reason = input.reason?.trim() || "General consultation";

  if (!doctorId || !dateStr || !time) {
    throw new Error("Doctor, date, and time are required.");
  }

  if (!isValidClinicTimeSlot(time)) {
    throw new Error("Please select a valid clinic appointment time slot.");
  }

  const { start, end } = parseAppointmentDate(dateStr);
  const now = new Date();
  if (isDateInPast(dateStr, now) || isTimeSlotInPast(dateStr, time, now)) {
    throw new Error("Cannot book an appointment in the past.");
  }

  try {
    let user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) {
      user = (await syncUser()) ?? null;
    }
    if (!user) {
      throw new Error(
        "User profile not found. Please wait a moment and try again.",
      );
    }

    const appointment = await prisma.$transaction(async (tx) => {
      const doctor = await tx.doctor.findUnique({ where: { id: doctorId } });
      if (!doctor) {
        throw new Error("Selected doctor was not found.");
      }
      if (!doctor.isActive) {
        throw new Error("This doctor is not currently accepting appointments.");
      }

      const existingBooking = await tx.appointment.findFirst({
        where: {
          doctorId,
          date: {
            gte: start,
            lt: end,
          },
          time,
          status: {
            in: [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED],
          },
        },
        select: { id: true },
      });

      if (existingBooking) {
        throw new Error(
          "This time slot is already booked. Please choose another time.",
        );
      }

      return tx.appointment.create({
        data: {
          userId: user.id,
          doctorId,
          date: start,
          time,
          reason,
          status: AppointmentStatus.CONFIRMED,
        },
        include: appointmentInclude,
      });
    });

    revalidatePath("/dashboard");
    revalidatePath("/appointments");
    revalidatePath("/admin");

    const transformed = transformAppointment(appointment);

    // Send booking notification email without failing the saved appointment
    await sendAppointmentBookingEmail({
      patientName: transformed.patientName || "Patient",
      patientEmail: transformed.patientEmail,
      doctorName: transformed.doctorName,
      doctorSpeciality: transformed.doctorSpeciality,
      date: transformed.date,
      time: formatTimeSlot(transformed.time),
      duration: transformed.duration,
      reason: transformed.reason || "General consultation",
    });

    return transformed;
  } catch (error) {
    console.error("Error booking appointment:", error);
    mapAppointmentError(error, "Failed to book appointment.");
  }
}

export async function updateAppointmentStatus(input: {
  id: string;
  status: AppointmentStatus;
}) {
  await requireAdmin();

  const id = input.id?.trim();
  if (!id) {
    throw new Error("Appointment ID is required.");
  }

  if (
    input.status !== AppointmentStatus.CONFIRMED &&
    input.status !== AppointmentStatus.COMPLETED
  ) {
    throw new Error("Invalid appointment status.");
  }

  try {
    const existing = await prisma.appointment.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!existing) {
      throw new Error("Appointment was not found.");
    }

    if (existing.status === AppointmentStatus.COMPLETED) {
      throw new Error(
        "Completed appointments cannot be transitioned back to another status.",
      );
    }

    if (existing.status === input.status) {
      throw new Error(`Appointment is already ${input.status.toLowerCase()}.`);
    }

    const appointment = await prisma.appointment.update({
      where: { id },
      data: { status: input.status },
      include: appointmentInclude,
    });

    revalidatePath("/admin");
    revalidatePath("/dashboard");
    revalidatePath("/appointments");

    return transformAppointment(appointment);
  } catch (error) {
    console.error("Error updating appointment status:", error);
    mapAppointmentError(error, "Failed to update appointment status.");
  }
}
