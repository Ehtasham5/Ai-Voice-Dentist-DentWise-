import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  AppointmentStatus,
  Gender,
  PrismaClient,
} from "../generated/prisma/client";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required to seed.");
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

function daysFromTodayUtc(daysOffset: number): Date {
  const now = new Date();
  const utc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + daysOffset,
  );
  return new Date(utc);
}

async function main() {
  console.log("Seeding AI Voice Dentist database...");

  // 1. Seed active and inactive doctors
  const doctorSeeds = [
    {
      name: "Dr. Sarah Mitchell",
      email: "sarah.mitchell@dentwise.example.com",
      phone: "+1-555-0101",
      speciality: "General & Preventive Dentistry",
      bio: "Focused on preventive cleanings, digital diagnostics, and gentle patient care.",
      imageUrl: "",
      gender: Gender.FEMALE,
      isActive: true,
    },
    {
      name: "Dr. Marcus Chen",
      email: "marcus.chen@dentwise.example.com",
      phone: "+1-555-0102",
      speciality: "Orthodontics & Aligners",
      bio: "Specializes in clear aligner therapy and bite alignment for teens and adults.",
      imageUrl: "",
      gender: Gender.MALE,
      isActive: true,
    },
    {
      name: "Dr. Elena Rodriguez",
      email: "elena.rodriguez@dentwise.example.com",
      phone: "+1-555-0103",
      speciality: "Cosmetic & Restorative Dentistry",
      bio: "Experienced in teeth whitening, porcelain veneers, and minimally invasive restorations.",
      imageUrl: "",
      gender: Gender.FEMALE,
      isActive: true,
    },
    {
      name: "Dr. David Patel",
      email: "david.patel@dentwise.example.com",
      phone: "+1-555-0104",
      speciality: "Oral Surgery (On Sabbatical)",
      bio: "Currently on sabbatical; inactive in patient booking flows.",
      imageUrl: "",
      gender: Gender.MALE,
      isActive: false,
    },
  ];

  const doctors = [];
  for (const doc of doctorSeeds) {
    const upserted = await prisma.doctor.upsert({
      where: { email: doc.email },
      create: doc,
      update: {
        name: doc.name,
        phone: doc.phone,
        speciality: doc.speciality,
        bio: doc.bio,
        imageUrl: doc.imageUrl,
        gender: doc.gender,
        isActive: doc.isActive,
      },
    });
    doctors.push(upserted);
  }

  // 2. Seed example patient users
  const userSeeds = [
    {
      clerkId: "seed_user_patient_1",
      email: "alex.taylor@example.com",
      firstName: "Alex",
      lastName: "Taylor",
      phone: "+1-555-0201",
    },
    {
      clerkId: "seed_user_patient_2",
      email: "jamie.nguyen@example.com",
      firstName: "Jamie",
      lastName: "Nguyen",
      phone: "+1-555-0202",
    },
  ];

  const users = [];
  for (const usr of userSeeds) {
    const upserted = await prisma.user.upsert({
      where: { clerkId: usr.clerkId },
      create: usr,
      update: {
        email: usr.email,
        firstName: usr.firstName,
        lastName: usr.lastName,
        phone: usr.phone,
      },
    });
    users.push(upserted);
  }

  // 3. Seed example appointments idempotently
  const appointmentSeeds = [
    {
      userId: users[0].id,
      doctorId: doctors[0].id,
      date: daysFromTodayUtc(2),
      time: "10:00",
      duration: 30,
      status: AppointmentStatus.CONFIRMED,
      reason: "Routine Checkup & Cleaning",
      notes: "Seeded upcoming appointment",
    },
    {
      userId: users[0].id,
      doctorId: doctors[1].id,
      date: daysFromTodayUtc(-5),
      time: "14:00",
      duration: 30,
      status: AppointmentStatus.COMPLETED,
      reason: "Orthodontic Evaluation",
      notes: "Seeded completed visit",
    },
    {
      userId: users[1].id,
      doctorId: doctors[2].id,
      date: daysFromTodayUtc(4),
      time: "11:30",
      duration: 30,
      status: AppointmentStatus.CONFIRMED,
      reason: "Teeth Whitening Consultation",
      notes: "Seeded upcoming appointment",
    },
  ];

  for (const appt of appointmentSeeds) {
    const existing = await prisma.appointment.findFirst({
      where: {
        userId: appt.userId,
        doctorId: appt.doctorId,
        date: appt.date,
        time: appt.time,
      },
    });

    if (!existing) {
      await prisma.appointment.create({ data: appt });
    }
  }

  console.log(
    `Seed complete: ${doctors.length} doctors, ${users.length} users, ${appointmentSeeds.length} sample appointments ensured.`,
  );
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
