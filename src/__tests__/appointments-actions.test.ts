import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppointmentStatus } from "../../generated/prisma/enums";

const mockAuth = vi.fn();
const mockCurrentUser = vi.fn();
const mockRevalidatePath = vi.fn();

const mockUserFindUnique = vi.fn();
const mockAppointmentFindMany = vi.fn();
const mockAppointmentFindUnique = vi.fn();
const mockAppointmentUpdate = vi.fn();
const mockAppointmentCount = vi.fn();

const mockTxDoctorFindUnique = vi.fn();
const mockTxAppointmentFindFirst = vi.fn();
const mockTxAppointmentCreate = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
  currentUser: mockCurrentUser,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

const mockSyncUser = vi.fn();
const mockSendAppointmentBookingEmail = vi.fn();

vi.mock("@/lib/actions/users", () => ({
  syncUser: mockSyncUser,
}));

vi.mock("@/lib/resend", () => ({
  sendAppointmentBookingEmail: mockSendAppointmentBookingEmail,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: mockUserFindUnique,
    },
    appointment: {
      findMany: mockAppointmentFindMany,
      findUnique: mockAppointmentFindUnique,
      update: mockAppointmentUpdate,
      count: mockAppointmentCount,
    },
    $transaction: async (
      callback: (tx: {
        doctor: { findUnique: typeof mockTxDoctorFindUnique };
        appointment: {
          findFirst: typeof mockTxAppointmentFindFirst;
          create: typeof mockTxAppointmentCreate;
        };
      }) => Promise<unknown>,
    ) =>
      callback({
        doctor: { findUnique: mockTxDoctorFindUnique },
        appointment: {
          findFirst: mockTxAppointmentFindFirst,
          create: mockTxAppointmentCreate,
        },
      }),
  },
}));

describe("Appointment actions authorization, filtering, and booking rules", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_EMAIL = "admin@dentwise.test";
  });

  it("filters dashboard user appointments and stats strictly by logged-in user id", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    const { getUserAppointments, getUserAppointmentStats } = await import(
      "@/lib/actions/appointments"
    );

    await expect(getUserAppointments()).rejects.toThrow("must be logged in");
    await expect(getUserAppointmentStats()).rejects.toThrow(
      "must be authenticated",
    );

    mockAuth.mockResolvedValue({ userId: "clerk_patient_1" });
    mockUserFindUnique.mockResolvedValue({ id: "db_patient_1" });
    mockAppointmentFindMany.mockResolvedValue([]);
    mockAppointmentCount.mockResolvedValueOnce(3).mockResolvedValueOnce(1);

    await getUserAppointments();
    expect(mockAppointmentFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "db_patient_1" },
      }),
    );

    const stats = await getUserAppointmentStats();
    expect(stats).toEqual({
      totalAppointments: 3,
      completedAppointments: 1,
    });
    expect(mockAppointmentCount).toHaveBeenNthCalledWith(1, {
      where: { userId: "db_patient_1" },
    });
    expect(mockAppointmentCount).toHaveBeenNthCalledWith(2, {
      where: {
        userId: "db_patient_1",
        status: AppointmentStatus.COMPLETED,
      },
    });
  });

  it("rejects unauthenticated booking, past times, inactive doctors, and duplicate slots", async () => {
    const { bookAppointment } = await import("@/lib/actions/appointments");

    mockAuth.mockResolvedValue({ userId: null });
    await expect(
      bookAppointment({
        doctorId: "doc_1",
        date: "2027-06-15",
        time: "10:00",
      }),
    ).rejects.toThrow("must be logged in");

    mockAuth.mockResolvedValue({ userId: "clerk_patient_1" });
    mockUserFindUnique.mockResolvedValue({ id: "db_patient_1" });

    // Invalid time slot
    await expect(
      bookAppointment({
        doctorId: "doc_1",
        date: "2027-06-15",
        time: "23:45",
      }),
    ).rejects.toThrow("valid clinic appointment time slot");

    // Past date
    await expect(
      bookAppointment({
        doctorId: "doc_1",
        date: "2020-01-10",
        time: "10:00",
      }),
    ).rejects.toThrow("Cannot book an appointment in the past");

    // Inactive doctor
    mockTxDoctorFindUnique.mockResolvedValue({ id: "doc_1", isActive: false });
    await expect(
      bookAppointment({
        doctorId: "doc_1",
        date: "2027-06-15",
        time: "10:00",
      }),
    ).rejects.toThrow("not currently accepting appointments");

    // Duplicate slot
    mockTxDoctorFindUnique.mockResolvedValue({ id: "doc_1", isActive: true });
    mockTxAppointmentFindFirst.mockResolvedValue({ id: "appt_existing" });
    await expect(
      bookAppointment({
        doctorId: "doc_1",
        date: "2027-06-15",
        time: "10:00",
      }),
    ).rejects.toThrow("already booked");

    // Successful booking
    mockTxAppointmentFindFirst.mockResolvedValue(null);
    mockTxAppointmentCreate.mockResolvedValue({
      id: "appt_new",
      date: new Date("2027-06-15T00:00:00.000Z"),
      time: "10:00",
      duration: 30,
      status: AppointmentStatus.CONFIRMED,
      notes: null,
      reason: "Routine checkup",
      userId: "db_patient_1",
      doctorId: "doc_1",
      createdAt: new Date(),
      updatedAt: new Date(),
      user: {
        firstName: "Alex",
        lastName: "Taylor",
        email: "alex@example.com",
      },
      doctor: {
        name: "Dr. Sarah Mitchell",
        imageUrl: "",
        speciality: "General Dentistry",
      },
    });

    const booked = await bookAppointment({
      doctorId: "doc_1",
      date: "2027-06-15",
      time: "10:00",
      reason: "Routine checkup",
    });
    expect(booked.id).toBe("appt_new");
    expect(booked.status).toBe(AppointmentStatus.CONFIRMED);
    expect(mockSendAppointmentBookingEmail).toHaveBeenCalledWith({
      patientName: "Alex Taylor",
      patientEmail: "alex@example.com",
      doctorName: "Dr. Sarah Mitchell",
      doctorSpeciality: "General Dentistry",
      date: "2027-06-15",
      time: "10:00 AM",
      duration: 30,
      reason: "Routine checkup",
    });
  });

  it("restricts appointment status updates to admins and blocks invalid transitions", async () => {
    const { updateAppointmentStatus } = await import(
      "@/lib/actions/appointments"
    );

    mockCurrentUser.mockResolvedValue({
      id: "patient_1",
      primaryEmailAddressId: "e1",
      emailAddresses: [{ id: "e1", emailAddress: "patient@dentwise.test" }],
    });
    await expect(
      updateAppointmentStatus({
        id: "appt_1",
        status: AppointmentStatus.COMPLETED,
      }),
    ).rejects.toThrow("Unauthorized: Administrator access is required.");

    mockCurrentUser.mockResolvedValue({
      id: "admin_1",
      primaryEmailAddressId: "e1",
      emailAddresses: [{ id: "e1", emailAddress: "admin@dentwise.test" }],
    });

    mockAppointmentFindUnique.mockResolvedValue({
      id: "appt_1",
      status: AppointmentStatus.COMPLETED,
    });
    await expect(
      updateAppointmentStatus({
        id: "appt_1",
        status: AppointmentStatus.CONFIRMED,
      }),
    ).rejects.toThrow("Completed appointments cannot be transitioned back");

    mockAppointmentFindUnique.mockResolvedValue({
      id: "appt_1",
      status: AppointmentStatus.CONFIRMED,
    });
    mockAppointmentUpdate.mockResolvedValue({
      id: "appt_1",
      date: new Date("2027-06-15T00:00:00.000Z"),
      time: "10:00",
      duration: 30,
      status: AppointmentStatus.COMPLETED,
      notes: null,
      reason: "Cleaning",
      userId: "u1",
      doctorId: "d1",
      createdAt: new Date(),
      updatedAt: new Date(),
      user: {
        firstName: "Alex",
        lastName: "Taylor",
        email: "alex@example.com",
      },
      doctor: {
        name: "Dr. Sarah Mitchell",
        imageUrl: "",
        speciality: "General Dentistry",
      },
    });

    const updated = await updateAppointmentStatus({
      id: "appt_1",
      status: AppointmentStatus.COMPLETED,
    });
    expect(updated.status).toBe(AppointmentStatus.COMPLETED);
  });
});
