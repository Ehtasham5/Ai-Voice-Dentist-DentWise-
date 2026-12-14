"use client";

import {
  CalendarIcon,
  CheckCircle2Icon,
  ClockIcon,
  StethoscopeIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  useBookAppointment,
  useGetBookedTimeSlots,
} from "@/hooks/use-appointments";
import { useGetActiveDoctors } from "@/hooks/use-doctors";
import type { TransformedAppointment } from "@/lib/actions/appointments";
import {
  APPOINTMENT_REASON_PRESETS,
  CLINIC_TIME_SLOTS,
  formatTimeSlot,
  isTimeSlotInPast,
  toLocalDateString,
} from "@/lib/appointments-utils";

interface AppointmentBookingProps {
  initialDoctorId?: string;
  initialReason?: string;
}

function AppointmentBooking({
  initialDoctorId,
  initialReason,
}: AppointmentBookingProps) {
  const {
    data: doctors = [],
    isLoading: doctorsLoading,
    isError: doctorsError,
  } = useGetActiveDoctors();

  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    initialDoctorId ?? "",
  );
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [reason, setReason] = useState<string>(initialReason ?? "");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedAppointment, setConfirmedAppointment] =
    useState<TransformedAppointment | null>(null);

  useEffect(() => {
    if (!selectedDoctorId && doctors.length > 0) {
      const matched = initialDoctorId
        ? doctors.find((doc) => doc.id === initialDoctorId)
        : undefined;
      setSelectedDoctorId(matched ? matched.id : doctors[0].id);
    }
  }, [doctors, initialDoctorId, selectedDoctorId]);

  const selectedDateStr = selectedDate ? toLocalDateString(selectedDate) : "";

  const {
    data: bookedSlots = [],
    isLoading: slotsLoading,
    isError: slotsError,
  } = useGetBookedTimeSlots(selectedDoctorId, selectedDateStr);

  const bookMutation = useBookAppointment();

  const selectedDoctor = doctors.find((doc) => doc.id === selectedDoctorId);

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setSelectedTime("");
    setSubmitError(null);
  };

  const handleDoctorSelect = (doctorId: string) => {
    setSelectedDoctorId(doctorId);
    setSelectedTime("");
    setSubmitError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    if (!selectedDoctorId || !selectedDateStr || !selectedTime) {
      setSubmitError("Please select a doctor, date, and available time slot.");
      return;
    }

    try {
      const created = await bookMutation.mutateAsync({
        doctorId: selectedDoctorId,
        date: selectedDateStr,
        time: selectedTime,
        reason: reason.trim() || "General consultation",
      });

      setConfirmedAppointment(created);
      setSelectedTime("");
      setReason("");
      toast.add({
        type: "success",
        title: "Appointment confirmed",
        description: `Booked with ${created.doctorName} on ${created.date} at ${formatTimeSlot(created.time)}.`,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to book appointment. Please try again.";
      setSubmitError(message);
    }
  };

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <CalendarIcon className="w-6 h-6 text-primary" />
          Book an Appointment
        </CardTitle>
        <CardDescription>
          Select an active dentist, choose an open date and time, and describe
          the reason for your visit.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-8">
        {confirmedAppointment && (
          <div className="rounded-2xl border border-primary/40 bg-primary/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2Icon className="w-6 h-6 text-primary shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-base">
                  Appointment Confirmed!
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  You are booked with{" "}
                  <span className="font-medium text-foreground">
                    {confirmedAppointment.doctorName}
                  </span>{" "}
                  on{" "}
                  <span className="font-medium text-foreground">
                    {confirmedAppointment.date}
                  </span>{" "}
                  at{" "}
                  <span className="font-medium text-foreground">
                    {formatTimeSlot(confirmedAppointment.time)}
                  </span>
                  .
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmedAppointment(null)}
            >
              Dismiss
            </Button>
          </div>
        )}

        {submitError && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* STEP 1: SELECT DOCTOR */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline">Step 1</Badge>
              <Label className="text-base font-semibold">
                Choose a Dentist
              </Label>
            </div>

            {doctorsLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-28 rounded-xl" />
              </div>
            ) : doctorsError ? (
              <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                Failed to load available dentists. Please refresh and try again.
              </div>
            ) : doctors.length === 0 ? (
              <div className="py-8 text-center border border-dashed border-border rounded-xl">
                <StethoscopeIcon className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  No active doctors are available for booking right now.
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {doctors.map((doctor) => {
                  const isSelected = doctor.id === selectedDoctorId;
                  const initials = doctor.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <button
                      type="button"
                      key={doctor.id}
                      onClick={() => handleDoctorSelect(doctor.id)}
                      className={`text-left p-4 rounded-xl border transition-all ${
                        isSelected
                          ? "border-primary bg-primary/10 ring-2 ring-primary/30"
                          : "border-border/60 bg-background/50 hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar size="lg">
                          <AvatarImage
                            src={doctor.imageUrl || undefined}
                            alt={doctor.name}
                          />
                          <AvatarFallback>{initials || "DR"}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="font-semibold truncate">
                            {doctor.name}
                          </div>
                          <div className="text-xs text-primary font-medium truncate">
                            {doctor.speciality}
                          </div>
                        </div>
                      </div>
                      {doctor.bio && (
                        <p className="text-xs text-muted-foreground mt-3 line-clamp-2">
                          {doctor.bio}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* STEP 2 & 3: DATE AND TIME SLOTS */}
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="outline">Step 2</Badge>
                <Label className="text-base font-semibold">Select a Date</Label>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/50 p-3 flex justify-center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  disabled={{ before: startOfToday }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="outline">Step 3</Badge>
                <Label className="text-base font-semibold">
                  Select an Available Time
                </Label>
              </div>

              {!selectedDoctorId || !selectedDateStr ? (
                <div className="h-full min-h-48 rounded-xl border border-dashed border-border flex items-center justify-center p-6 text-sm text-muted-foreground">
                  Select a dentist and date to view open time slots.
                </div>
              ) : slotsLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {CLINIC_TIME_SLOTS.slice(0, 6).map((slot) => (
                    <Skeleton key={slot} className="h-10 rounded-lg" />
                  ))}
                </div>
              ) : slotsError ? (
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                  Could not load booked time slots for this date.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {CLINIC_TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isPast = isTimeSlotInPast(selectedDateStr, slot);
                      const isDisabled = isBooked || isPast;
                      const isSelected = selectedTime === slot;

                      return (
                        <Button
                          key={slot}
                          type="button"
                          variant={isSelected ? "default" : "outline"}
                          disabled={isDisabled}
                          onClick={() => {
                            setSelectedTime(slot);
                            setSubmitError(null);
                          }}
                          className="justify-center gap-1.5"
                        >
                          <ClockIcon className="w-3.5 h-3.5" />
                          <span>{formatTimeSlot(slot)}</span>
                        </Button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Unavailable slots are already booked or have passed for
                    today.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* STEP 4: REASON */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline">Step 4</Badge>
              <Label
                htmlFor="appointment-reason"
                className="text-base font-semibold"
              >
                Reason for Visit
              </Label>
            </div>

            <div className="flex flex-wrap gap-2">
              {APPOINTMENT_REASON_PRESETS.map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={reason === preset ? "default" : "outline"}
                  onClick={() => setReason(preset)}
                >
                  {preset}
                </Button>
              ))}
            </div>

            <Textarea
              id="appointment-reason"
              placeholder="Describe any symptoms, questions, or treatment goals..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>

          {/* SUMMARY + SUBMIT */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border/60 bg-background/60 p-5">
            <div className="text-sm space-y-1">
              <div className="font-medium">Booking Summary</div>
              <div className="text-muted-foreground">
                {selectedDoctor ? selectedDoctor.name : "No doctor selected"}
                {selectedDateStr ? ` • ${selectedDateStr}` : ""}
                {selectedTime ? ` • ${formatTimeSlot(selectedTime)}` : ""}
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={
                bookMutation.isPending ||
                !selectedDoctorId ||
                !selectedDateStr ||
                !selectedTime
              }
            >
              {bookMutation.isPending ? "Confirming..." : "Confirm Appointment"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default AppointmentBooking;
