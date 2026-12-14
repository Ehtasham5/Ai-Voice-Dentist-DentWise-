import { beforeEach, describe, expect, it, vi } from "vitest";
import { Gender } from "../../generated/prisma/enums";

const mockCurrentUser = vi.fn();
const mockRevalidatePath = vi.fn();

const mockDoctorFindFirst = vi.fn();
const mockDoctorFindUnique = vi.fn();
const mockDoctorCreate = vi.fn();
const mockDoctorUpdate = vi.fn();
const mockDoctorDelete = vi.fn();
const mockAppointmentCount = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  currentUser: mockCurrentUser,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    doctor: {
      findFirst: mockDoctorFindFirst,
      findUnique: mockDoctorFindUnique,
      create: mockDoctorCreate,
      update: mockDoctorUpdate,
      delete: mockDoctorDelete,
    },
    appointment: {
      count: mockAppointmentCount,
    },
  },
}));

describe("Doctor server actions authorization & validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_EMAIL = "admin@dentwise.test";
  });

  it("rejects doctor creation by unauthenticated or non-admin users", async () => {
    mockCurrentUser.mockResolvedValue(null);
    const { createDoctor } = await import("@/lib/actions/doctors");

    await expect(
      createDoctor({
        name: "Dr. Jane Doe",
        email: "jane@dentwise.test",
        phone: "555-0100",
        speciality: "General Dentistry",
        gender: Gender.FEMALE,
      }),
    ).rejects.toThrow("Authentication required");

    mockCurrentUser.mockResolvedValue({
      id: "u1",
      primaryEmailAddressId: "e1",
      emailAddresses: [{ id: "e1", emailAddress: "patient@dentwise.test" }],
    });

    await expect(
      createDoctor({
        name: "Dr. Jane Doe",
        email: "jane@dentwise.test",
        phone: "555-0100",
        speciality: "General Dentistry",
        gender: Gender.FEMALE,
      }),
    ).rejects.toThrow("Unauthorized: Administrator access is required.");
  });

  it("rejects invalid fields and duplicate doctor email", async () => {
    mockCurrentUser.mockResolvedValue({
      id: "admin",
      primaryEmailAddressId: "e1",
      emailAddresses: [{ id: "e1", emailAddress: "admin@dentwise.test" }],
    });
    const { createDoctor } = await import("@/lib/actions/doctors");

    await expect(
      createDoctor({
        name: "A",
        email: "not-an-email",
        phone: "123",
        speciality: "",
        gender: Gender.MALE,
      }),
    ).rejects.toThrow("Doctor name must be at least 2 characters.");

    mockDoctorFindFirst.mockResolvedValue({ id: "existing_doc" });
    await expect(
      createDoctor({
        name: "Dr. Jane Doe",
        email: "jane@dentwise.test",
        phone: "+1-555-0100",
        speciality: "Orthodontics",
        gender: Gender.FEMALE,
      }),
    ).rejects.toThrow("A doctor with this email address already exists.");
  });

  it("allows admin to create, update, toggle active status, and delete unused doctor", async () => {
    mockCurrentUser.mockResolvedValue({
      id: "admin",
      primaryEmailAddressId: "e1",
      emailAddresses: [{ id: "e1", emailAddress: "admin@dentwise.test" }],
    });
    const { createDoctor, updateDoctor, setDoctorActiveStatus, deleteDoctor } =
      await import("@/lib/actions/doctors");

    mockDoctorFindFirst.mockResolvedValue(null);
    mockDoctorCreate.mockResolvedValue({
      id: "doc_1",
      name: "Dr. Jane Doe",
      email: "jane@dentwise.test",
      phone: "+1-555-0100",
      speciality: "Orthodontics",
      bio: null,
      imageUrl: "",
      gender: Gender.FEMALE,
      isActive: true,
      _count: { appointments: 0 },
    });

    const created = await createDoctor({
      name: "Dr. Jane Doe",
      email: "JANE@dentwise.test",
      phone: "+1-555-0100",
      speciality: "Orthodontics",
      gender: Gender.FEMALE,
    });
    expect(created.email).toBe("jane@dentwise.test");
    expect(created.appointmentsCount).toBe(0);

    mockDoctorFindUnique.mockResolvedValue({
      id: "doc_1",
      name: "Dr. Jane Doe",
      email: "jane@dentwise.test",
      phone: "+1-555-0100",
      speciality: "Orthodontics",
      bio: null,
      imageUrl: "",
      gender: Gender.FEMALE,
      isActive: true,
    });
    mockDoctorUpdate.mockResolvedValue({
      id: "doc_1",
      name: "Dr. Jane Updated",
      email: "jane@dentwise.test",
      phone: "+1-555-0100",
      speciality: "Cosmetic Dentistry",
      bio: null,
      imageUrl: "",
      gender: Gender.FEMALE,
      isActive: false,
      _count: { appointments: 0 },
    });

    const updated = await updateDoctor({
      id: "doc_1",
      name: "Dr. Jane Updated",
      speciality: "Cosmetic Dentistry",
    });
    expect(updated.name).toBe("Dr. Jane Updated");

    const toggled = await setDoctorActiveStatus({
      id: "doc_1",
      isActive: false,
    });
    expect(toggled.isActive).toBe(false);

    mockAppointmentCount.mockResolvedValue(1);
    await expect(deleteDoctor("doc_1")).rejects.toThrow(
      "Cannot delete a doctor who has existing appointments",
    );

    mockAppointmentCount.mockResolvedValue(0);
    mockDoctorDelete.mockResolvedValue({ id: "doc_1" });
    await expect(deleteDoctor("doc_1")).resolves.toEqual({ id: "doc_1" });
  });
});
