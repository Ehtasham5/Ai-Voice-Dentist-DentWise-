"use client";

import { CalendarCheckIcon } from "lucide-react";
import AppointmentCard from "@/components/appointments/AppointmentCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetUserAppointments } from "@/hooks/use-appointments";

function AppointmentList() {
  const {
    data: appointments = [],
    isLoading,
    isError,
    error,
  } = useGetUserAppointments();

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <CalendarCheckIcon className="w-5 h-5 text-primary" />
          Your Appointments
        </CardTitle>
        <CardDescription>
          View all of your scheduled and completed dental visits.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center text-sm text-destructive">
            {error instanceof Error
              ? error.message
              : "Failed to load your appointments."}
          </div>
        ) : appointments.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-border rounded-xl">
            <CalendarCheckIcon className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-medium">No appointments booked yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Use the booking form above to schedule your first visit.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default AppointmentList;
