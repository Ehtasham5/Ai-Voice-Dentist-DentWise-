"use client";

import {
  MailIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  StethoscopeIcon,
  Trash2Icon,
} from "lucide-react";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  useCreateDoctor,
  useDeleteDoctor,
  useGetDoctors,
  useSetDoctorActiveStatus,
  useUpdateDoctor,
} from "@/hooks/use-doctors";
import type { Gender } from "../../../generated/prisma/enums";

interface DoctorFormState {
  name: string;
  email: string;
  phone: string;
  speciality: string;
  bio: string;
  imageUrl: string;
  gender: Gender;
  isActive: boolean;
}

const initialFormState: DoctorFormState = {
  name: "",
  email: "",
  phone: "",
  speciality: "",
  bio: "",
  imageUrl: "",
  gender: "MALE",
  isActive: true,
};

function DoctorsManagement() {
  const { data: doctors = [], isLoading, isError } = useGetDoctors();
  const createDoctorMutation = useCreateDoctor();
  const updateDoctorMutation = useUpdateDoctor();
  const setStatusMutation = useSetDoctorActiveStatus();
  const deleteDoctorMutation = useDeleteDoctor();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [formState, setFormState] = useState<DoctorFormState>(initialFormState);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const isSaving =
    createDoctorMutation.isPending || updateDoctorMutation.isPending;

  const openAddDialog = () => {
    setEditingDoctorId(null);
    setFormState(initialFormState);
    setFormError(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (doctor: (typeof doctors)[number]) => {
    setEditingDoctorId(doctor.id);
    setFormState({
      name: doctor.name,
      email: doctor.email,
      phone: doctor.phone,
      speciality: doctor.speciality,
      bio: doctor.bio ?? "",
      imageUrl: doctor.imageUrl ?? "",
      gender: doctor.gender,
      isActive: doctor.isActive,
    });
    setFormError(null);
    setIsDialogOpen(true);
  };

  const handleFormSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    try {
      if (editingDoctorId) {
        await updateDoctorMutation.mutateAsync({
          id: editingDoctorId,
          ...formState,
        });
        toast.add({
          type: "success",
          title: "Doctor updated",
          description: `${formState.name} has been updated.`,
        });
      } else {
        await createDoctorMutation.mutateAsync(formState);
        toast.add({
          type: "success",
          title: "Doctor added",
          description: `${formState.name} is now registered.`,
        });
      }
      setIsDialogOpen(false);
      setFormState(initialFormState);
      setEditingDoctorId(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save doctor.";
      setFormError(message);
    }
  };

  const handleToggleActive = async (doctorId: string, nextStatus: boolean) => {
    setListError(null);
    try {
      await setStatusMutation.mutateAsync({
        id: doctorId,
        isActive: nextStatus,
      });
      toast.add({
        type: "success",
        title: nextStatus ? "Doctor activated" : "Doctor deactivated",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to update doctor status.";
      setListError(message);
    }
  };

  const handleDelete = async (doctorId: string, name: string) => {
    setListError(null);
    try {
      await deleteDoctorMutation.mutateAsync(doctorId);
      toast.add({
        type: "success",
        title: "Doctor removed",
        description: `${name} was removed.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete doctor.";
      setListError(message);
    }
  };

  return (
    <Card className="mb-12 border-border/50 bg-card/80">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2 text-xl">
            <StethoscopeIcon className="w-5 h-5 text-primary" />
            Doctors Management
          </CardTitle>
          <CardDescription>
            Manage dental specialists and control their availability for patient
            bookings.
          </CardDescription>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger
            render={
              <Button className="gap-2" onClick={openAddDialog}>
                <PlusIcon className="w-4 h-4" />
                Add Doctor
              </Button>
            }
          />
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingDoctorId ? "Edit Doctor" : "Add New Doctor"}
              </DialogTitle>
              <DialogDescription>
                {editingDoctorId
                  ? "Update the doctor's profile details and availability."
                  : "Enter the doctor's profile details to register them on the platform."}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {formError && (
                <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="doctor-name">Full Name</Label>
                  <Input
                    id="doctor-name"
                    placeholder="Dr. Sarah Johnson"
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="doctor-speciality">Speciality</Label>
                  <Input
                    id="doctor-speciality"
                    placeholder="General Dentistry"
                    value={formState.speciality}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        speciality: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="doctor-email">Email</Label>
                  <Input
                    id="doctor-email"
                    type="email"
                    placeholder="sarah@dentwise.com"
                    value={formState.email}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="doctor-phone">Phone</Label>
                  <Input
                    id="doctor-phone"
                    placeholder="+1 (555) 123-4567"
                    value={formState.phone}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div className="space-y-2">
                  <Label htmlFor="doctor-gender">Gender</Label>
                  <Select
                    value={formState.gender}
                    onValueChange={(value) => {
                      if (value === "MALE" || value === "FEMALE") {
                        setFormState((prev) => ({ ...prev, gender: value }));
                      }
                    }}
                  >
                    <SelectTrigger id="doctor-gender" className="w-full">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MALE">Male</SelectItem>
                      <SelectItem value="FEMALE">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2">
                  <Label htmlFor="doctor-active" className="cursor-pointer">
                    Active Status
                  </Label>
                  <Switch
                    id="doctor-active"
                    checked={formState.isActive}
                    onCheckedChange={(checked) =>
                      setFormState((prev) => ({ ...prev, isActive: checked }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="doctor-image">Avatar URL (optional)</Label>
                <Input
                  id="doctor-image"
                  placeholder="https://images.unsplash.com/..."
                  value={formState.imageUrl}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      imageUrl: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="doctor-bio">Bio</Label>
                <Textarea
                  id="doctor-bio"
                  placeholder="Brief clinical background and areas of focus..."
                  value={formState.bio}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving
                    ? "Saving..."
                    : editingDoctorId
                      ? "Update Doctor"
                      : "Save Doctor"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent>
        {listError && (
          <div className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {listError}
          </div>
        )}

        {isLoading ? (
          <div className="py-12 text-center text-muted-foreground">
            Loading doctors...
          </div>
        ) : isError ? (
          <div className="py-12 text-center text-destructive">
            Failed to load doctors. Please try refreshing the page.
          </div>
        ) : doctors.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-border rounded-xl">
            <StethoscopeIcon className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-medium">No doctors found</p>
            <p className="text-sm text-muted-foreground mt-1">
              Add your first dental specialist to start accepting appointments.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {doctors.map((doctor) => {
              const initials = doctor.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              const isToggling =
                setStatusMutation.isPending &&
                setStatusMutation.variables?.id === doctor.id;
              const isDeleting =
                deleteDoctorMutation.isPending &&
                deleteDoctorMutation.variables === doctor.id;

              return (
                <div
                  key={doctor.id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-border/60 bg-background/50 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <Avatar size="lg">
                      <AvatarImage
                        src={doctor.imageUrl || undefined}
                        alt={doctor.name}
                      />
                      <AvatarFallback>{initials || "DR"}</AvatarFallback>
                    </Avatar>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-base">
                          {doctor.name}
                        </h3>
                        <Badge
                          variant={doctor.isActive ? "default" : "secondary"}
                        >
                          {doctor.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p className="text-sm text-primary font-medium">
                        {doctor.speciality}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
                        <span className="inline-flex items-center gap-1">
                          <MailIcon className="w-3.5 h-3.5" />
                          {doctor.email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <PhoneIcon className="w-3.5 h-3.5" />
                          {doctor.phone}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-border/50">
                    <div className="text-left md:text-right mr-2">
                      <div className="text-lg font-bold">
                        {doctor.appointmentsCount}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Appointments
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {doctor.isActive ? "Active" : "Paused"}
                      </span>
                      <Switch
                        checked={doctor.isActive}
                        disabled={isToggling}
                        onCheckedChange={(checked) =>
                          handleToggleActive(doctor.id, checked)
                        }
                        aria-label={`Toggle active status for ${doctor.name}`}
                      />
                    </div>

                    <Button
                      size="icon-sm"
                      variant="outline"
                      onClick={() => openEditDialog(doctor)}
                      aria-label={`Edit ${doctor.name}`}
                    >
                      <PencilIcon className="w-3.5 h-3.5" />
                    </Button>

                    {doctor.appointmentsCount === 0 && (
                      <Button
                        size="icon-sm"
                        variant="destructive"
                        disabled={isDeleting}
                        onClick={() => handleDelete(doctor.id, doctor.name)}
                        aria-label={`Delete ${doctor.name}`}
                      >
                        <Trash2Icon className="w-3.5 h-3.5" />
                      </Button>
                    )}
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

export default DoctorsManagement;
