"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type CreateDoctorInput,
  createDoctor,
  deleteDoctor,
  getActiveDoctors,
  getDoctors,
  setDoctorActiveStatus,
  type UpdateDoctorInput,
  updateDoctor,
} from "@/lib/actions/doctors";

export function useGetDoctors() {
  return useQuery({
    queryKey: ["getDoctors"],
    queryFn: () => getDoctors(),
  });
}

export function useGetActiveDoctors() {
  return useQuery({
    queryKey: ["getActiveDoctors"],
    queryFn: () => getActiveDoctors(),
  });
}

export function useCreateDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateDoctorInput) => createDoctor(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["getDoctors"] }),
        queryClient.invalidateQueries({ queryKey: ["getActiveDoctors"] }),
      ]);
    },
  });
}

export function useUpdateDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateDoctorInput) => updateDoctor(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["getDoctors"] }),
        queryClient.invalidateQueries({ queryKey: ["getActiveDoctors"] }),
        queryClient.invalidateQueries({ queryKey: ["getAppointments"] }),
        queryClient.invalidateQueries({ queryKey: ["getUserAppointments"] }),
      ]);
    },
  });
}

export function useSetDoctorActiveStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { id: string; isActive: boolean }) =>
      setDoctorActiveStatus(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["getDoctors"] }),
        queryClient.invalidateQueries({ queryKey: ["getActiveDoctors"] }),
      ]);
    },
  });
}

export function useDeleteDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDoctor(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["getDoctors"] }),
        queryClient.invalidateQueries({ queryKey: ["getActiveDoctors"] }),
        queryClient.invalidateQueries({ queryKey: ["getAppointments"] }),
        queryClient.invalidateQueries({ queryKey: ["getUserAppointments"] }),
      ]);
    },
  });
}
