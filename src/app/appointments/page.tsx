import { SignInButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import AppointmentBooking from "@/components/appointments/AppointmentBooking";
import AppointmentList from "@/components/appointments/AppointmentList";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { syncUser } from "@/lib/actions/users";

interface AppointmentsPageProps {
  searchParams: Promise<{
    doctorId?: string;
    reason?: string;
  }>;
}

async function AppointmentsPage({ searchParams }: AppointmentsPageProps) {
  const user = await currentUser();

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold">Sign In to Book</h1>
          <p className="text-sm text-muted-foreground">
            Please sign in to browse available dentists, check open slots, and
            book an appointment.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <SignInButton mode="modal">
              <Button className="w-full sm:w-auto">Sign In</Button>
            </SignInButton>
            <Link href="/">
              <Button variant="outline" className="w-full sm:w-auto">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  let syncError: string | null = null;
  try {
    await syncUser();
  } catch (error) {
    syncError =
      error instanceof Error
        ? error.message
        : "Unable to synchronize your account profile.";
  }

  if (syncError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl border border-destructive/40 bg-card p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold">Account Sync Issue</h1>
          <p className="text-sm text-muted-foreground">{syncError}</p>
          <Link href="/dashboard">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const params = await searchParams;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-8 pt-24 space-y-10">
        <AppointmentBooking
          initialDoctorId={params.doctorId}
          initialReason={params.reason}
        />
        <AppointmentList />
      </main>
    </div>
  );
}

export default AppointmentsPage;
