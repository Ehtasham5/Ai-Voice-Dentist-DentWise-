"use client";

import { useUser } from "@clerk/nextjs";
import { CalendarIcon, MicIcon, SparklesIcon } from "lucide-react";
import Link from "next/link";
import AvailableDoctors from "@/components/dashboard/AvailableDoctors";
import DashboardStats from "@/components/dashboard/DashboardStats";
import UpcomingAppointments from "@/components/dashboard/UpcomingAppointments";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import {
  useGetUserAppointmentStats,
  useGetUserAppointments,
} from "@/hooks/use-appointments";
import { AppointmentStatus } from "../../../generated/prisma/enums";

function DashboardClient() {
  const { user, isLoaded, isSignedIn } = useUser();
  const {
    data: appointments = [],
    isLoading: appointmentsLoading,
    isError: appointmentsError,
    error: appointmentsErrorObj,
  } = useGetUserAppointments();
  const { data: stats } = useGetUserAppointmentStats();

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-8 pt-24">
          <div className="flex items-center justify-center h-80">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Loading your dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold">Sign in required</h1>
          <p className="text-sm text-muted-foreground">
            Please sign in to access your patient dashboard and appointments.
          </p>
          <Link href="/">
            <Button className="w-full">Go to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const todayStr = new Date().toISOString().split("T")[0];
  const upcomingCount = appointments.filter(
    (app) => app.status === AppointmentStatus.CONFIRMED && app.date >= todayStr,
  ).length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-8 pt-24 space-y-10">
        {/* WELCOME BANNER */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-gradient-to-br from-primary/10 via-primary/5 to-background rounded-3xl p-8 border border-primary/20">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
              <SparklesIcon className="w-3.5 h-3.5 text-primary" />
              <span className="text-sm font-medium text-primary">
                Patient Dashboard
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">
              Welcome back, {user?.firstName || "there"}!
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Track your upcoming dental visits, talk with our AI voice dental
              assistant, or book a new appointment with our specialists.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/voice">
              <Button variant="outline" size="lg" className="gap-2">
                <MicIcon className="w-4 h-4 text-primary" />
                AI Voice Assistant
              </Button>
            </Link>
            <Link href="/appointments">
              <Button size="lg" className="gap-2">
                <CalendarIcon className="w-4 h-4" />
                Book Appointment
              </Button>
            </Link>
          </div>
        </div>

        <DashboardStats
          totalAppointments={stats?.totalAppointments ?? appointments.length}
          completedAppointments={
            stats?.completedAppointments ??
            appointments.filter(
              (app) => app.status === AppointmentStatus.COMPLETED,
            ).length
          }
          upcomingAppointments={upcomingCount}
        />

        <UpcomingAppointments
          appointments={appointments}
          isLoading={appointmentsLoading}
          isError={appointmentsError}
          errorMessage={
            appointmentsErrorObj instanceof Error
              ? appointmentsErrorObj.message
              : undefined
          }
        />

        <AvailableDoctors />
      </main>
    </div>
  );
}

export default DashboardClient;
