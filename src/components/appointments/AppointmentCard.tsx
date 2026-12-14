"use client";

import { CalendarIcon, ClockIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { TransformedAppointment } from "@/lib/actions/appointments";
import { formatTimeSlot } from "@/lib/appointments-utils";
import { AppointmentStatus } from "../../../generated/prisma/enums";

interface AppointmentCardProps {
  appointment: TransformedAppointment;
}

function AppointmentCard({ appointment }: AppointmentCardProps) {
  const isCompleted = appointment.status === AppointmentStatus.COMPLETED;
  const initials = appointment.doctorName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-border/60 bg-background/50 hover:border-primary/30 transition-colors">
      <div className="flex items-start sm:items-center gap-3.5">
        <Avatar size="lg">
          <AvatarImage
            src={appointment.doctorImageUrl || undefined}
            alt={appointment.doctorName}
          />
          <AvatarFallback>{initials || "DR"}</AvatarFallback>
        </Avatar>

        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-base">
              {appointment.doctorName}
            </h3>
            <Badge variant={isCompleted ? "secondary" : "default"}>
              {appointment.status}
            </Badge>
          </div>
          <p className="text-xs text-primary font-medium">
            {appointment.doctorSpeciality}
          </p>
          <p className="text-sm text-muted-foreground">
            {appointment.reason || "General consultation"}
          </p>
        </div>
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 text-xs text-muted-foreground border-t sm:border-t-0 pt-3 sm:pt-0 border-border/50 shrink-0">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          <CalendarIcon className="w-3.5 h-3.5 text-primary" />
          {appointment.date}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ClockIcon className="w-3.5 h-3.5" />
          {formatTimeSlot(appointment.time)} ({appointment.duration} min)
        </span>
      </div>
    </div>
  );
}

export default AppointmentCard;
