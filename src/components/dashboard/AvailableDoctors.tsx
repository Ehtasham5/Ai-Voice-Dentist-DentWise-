"use client";

import { CalendarPlusIcon, StethoscopeIcon } from "lucide-react";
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
import { useGetActiveDoctors } from "@/hooks/use-doctors";

function AvailableDoctors() {
  const {
    data: doctors = [],
    isLoading,
    isError,
    error,
  } = useGetActiveDoctors();

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <StethoscopeIcon className="w-5 h-5 text-primary" />
          Available Dentists
        </CardTitle>
        <CardDescription>
          Choose an active dental specialist to book your next visit.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center text-sm text-destructive">
            {error instanceof Error
              ? error.message
              : "Failed to load available dentists."}
          </div>
        ) : doctors.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-border rounded-xl">
            <StethoscopeIcon className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-medium">No active doctors available</p>
            <p className="text-sm text-muted-foreground mt-1">
              Please check back soon as our dental team updates availability.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map((doctor) => {
              const initials = doctor.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div
                  key={doctor.id}
                  className="flex flex-col justify-between gap-4 p-5 rounded-xl border border-border/60 bg-background/50 hover:border-primary/40 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Avatar size="lg">
                        <AvatarImage
                          src={doctor.imageUrl || undefined}
                          alt={doctor.name}
                        />
                        <AvatarFallback>{initials || "DR"}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <h3 className="font-semibold truncate">
                          {doctor.name}
                        </h3>
                        <p className="text-xs text-primary font-medium truncate">
                          {doctor.speciality}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {doctor.bio ||
                        "Experienced dental care specialist dedicated to patient comfort."}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/40">
                    <Badge variant="outline">Available</Badge>
                    <Link href={`/appointments?doctorId=${doctor.id}`}>
                      <Button size="sm" variant="outline" className="gap-1.5">
                        <CalendarPlusIcon className="w-3.5 h-3.5" />
                        Book
                      </Button>
                    </Link>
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

export default AvailableDoctors;
