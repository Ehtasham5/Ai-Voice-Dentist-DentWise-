"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type BookAppointmentInput,
  bookAppointment,
  getAppointments,
  getBookedTimeSlots,
  getUserAppointmentStats,
  getUserAppointments,
  updateAppointmentStatus,
} from "@/lib/actions/appointments";
import type { AppointmentStatus } from "../../generated/prisma/enums";

export function useGetAppointments() {
  return useQuery({
    queryKey: ["getAppointments"],
    queryFn: () => getAppointments(),
  });
}

export function useGetUserAppointments() {
  return useQuery({
    queryKey: ["getUserAppointments"],
    queryFn: () => getUserAppointments(),
  });
}

export function useGetUserAppointmentStats() {
  return useQuery({
    queryKey: ["getUserAppointmentStats"],
    queryFn: () => getUserAppointmentStats(),
  });
}

export function useGetBookedTimeSlots(doctorId: string, date: string) {
  return useQuery({
    queryKey: ["getBookedTimeSlots", doctorId, date],
    queryFn: () => getBookedTimeSlots(doctorId, date),
    enabled: Boolean(doctorId && date),
  });
}

export function useBookAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: BookAppointmentInput) => bookAppointment(input),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["getAppointments"] }),
        queryClient.invalidateQueries({ queryKey: ["getUserAppointments"] }),
        queryClient.invalidateQueries({
          queryKey: ["getUserAppointmentStats"],
        }),
        queryClient.invalidateQueries({ queryKey: ["getDoctors"] }),
        queryClient.invalidateQueries({ queryKey: ["getActiveDoctors"] }),
        queryClient.invalidateQueries({
          queryKey: ["getBookedTimeSlots", variables.doctorId, variables.date],
        }),
      ]);
    },
  });
}

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { id: string; status: AppointmentStatus }) =>
      updateAppointmentStatus(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["getAppointments"] }),
        queryClient.invalidateQueries({ queryKey: ["getUserAppointments"] }),
        queryClient.invalidateQueries({
          queryKey: ["getUserAppointmentStats"],
        }),
        queryClient.invalidateQueries({ queryKey: ["getDoctors"] }),
      ]);
    },
  });
}
