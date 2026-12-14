"use client";

import { CalendarIcon, CheckCircle2Icon, ClockIcon } from "lucide-react";
import { useState } from "react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import {
  useGetAppointments,
  useUpdateAppointmentStatus,
} from "@/hooks/use-appointments";
import { AppointmentStatus } from "../../../generated/prisma/enums";

function RecentAppointments() {
  const {
    data: appointments = [],
    isLoading,
    isError,
    error,
  } = useGetAppointments();
  const updateStatusMutation = useUpdateAppointmentStatus();
  const [actionError, setActionError] = useState<string | null>(null);

  const handleMarkCompleted = async (id: string) => {
    setActionError(null);
    try {
      await updateStatusMutation.mutateAsync({
        id,
        status: AppointmentStatus.COMPLETED,
      });
      toast.add({
        type: "success",
        title: "Appointment completed",
        description: "The appointment status has been updated.",
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update appointment status.";
      setActionError(message);
    }
  };

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <CalendarIcon className="w-5 h-5 text-primary" />
          Recent Appointments
        </CardTitle>
        <CardDescription>
          Review patient bookings and mark confirmed visits as completed.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {actionError && (
          <div className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {actionError}
          </div>
        )}

        {isLoading ? (
          <div className="py-12 text-center text-muted-foreground">
            Loading appointments...
          </div>
        ) : isError ? (
          <div className="py-12 text-center text-destructive">
            {error instanceof Error
              ? error.message
              : "Failed to load appointments. Please try refreshing the page."}
          </div>
        ) : appointments.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-border rounded-xl">
            <CalendarIcon className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-medium">No appointments yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Booked patient appointments will appear here once scheduled.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Date &amp; Time</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.map((appointment) => {
                const isCompleted =
                  appointment.status === AppointmentStatus.COMPLETED;
                const doctorInitials = (appointment.doctorName || "DR")
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();

                const isUpdatingThis =
                  updateStatusMutation.isPending &&
                  updateStatusMutation.variables?.id === appointment.id;

                return (
                  <TableRow key={appointment.id}>
                    <TableCell>
                      <div className="font-medium">
                        {appointment.patientName || "Patient"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {appointment.patientEmail}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar size="sm">
                          <AvatarImage
                            src={appointment.doctorImageUrl || undefined}
                            alt={appointment.doctorName}
                          />
                          <AvatarFallback>{doctorInitials}</AvatarFallback>
                        </Avatar>
                        <span>{appointment.doctorName}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1.5 font-medium">
                        <CalendarIcon className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>{appointment.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                        <ClockIcon className="w-3 h-3" />
                        <span>{appointment.time}</span>
                      </div>
                    </TableCell>

                    <TableCell className="max-w-[200px] truncate">
                      {appointment.reason || "General consultation"}
                    </TableCell>

                    <TableCell>
                      <Badge variant={isCompleted ? "secondary" : "default"}>
                        {appointment.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <CheckCircle2Icon className="w-3.5 h-3.5 text-primary" />
                          Completed
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isUpdatingThis}
                          onClick={() => handleMarkCompleted(appointment.id)}
                        >
                          {isUpdatingThis ? "Updating..." : "Mark Completed"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export default RecentAppointments;
