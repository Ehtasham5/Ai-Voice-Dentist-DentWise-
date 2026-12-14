"use client";

import { CalendarIcon, ClockIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { TransformedAppointment } from "@/lib/actions/appointments";
import { AppointmentStatus } from "../../../generated/prisma/enums";

interface UpcomingAppointmentsProps {
  appointments: TransformedAppointment[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
}

function UpcomingAppointments({
  appointments,
  isLoading,
  isError,
  errorMessage,
}: UpcomingAppointmentsProps) {
  const todayStr = new Date().toISOString().split("T")[0];
  const upcoming = appointments.filter(
    (app) => app.status === AppointmentStatus.CONFIRMED && app.date >= todayStr,
  );

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2 text-xl">
            <CalendarIcon className="w-5 h-5 text-primary" />
            Upcoming Appointments
          </CardTitle>
          <CardDescription>
            Your confirmed dental visits scheduled with our care team.
          </CardDescription>
        </div>

        <Link href="/appointments">
          <Button size="sm" className="gap-1.5">
            <PlusIcon className="w-4 h-4" />
            Book Visit
          </Button>
        </Link>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center text-sm text-destructive">
            {errorMessage || "Failed to load your appointments."}
          </div>
        ) : upcoming.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-border rounded-xl">
            <CalendarIcon className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-medium">No upcoming appointments</p>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Schedule a consultation or checkup with an available dentist.
            </p>
            <Link href="/appointments">
              <Button size="sm">Schedule Appointment</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((appointment) => {
              const initials = appointment.doctorName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div
                  key={appointment.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-border/60 bg-background/50"
                >
                  <div className="flex items-center gap-3">
                    <Avatar size="lg">
                      <AvatarImage
                        src={appointment.doctorImageUrl || undefined}
                        alt={appointment.doctorName}
                      />
                      <AvatarFallback>{initials || "DR"}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold">
                        {appointment.doctorName}
                      </div>
                      <div className="text-xs text-primary">
                        {appointment.doctorSpeciality}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {appointment.reason || "General consultation"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2">
                    <Badge>{appointment.status}</Badge>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarIcon className="w-3.5 h-3.5" />
                        {appointment.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ClockIcon className="w-3.5 h-3.5" />
                        {appointment.time}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default UpcomingAppointments;
