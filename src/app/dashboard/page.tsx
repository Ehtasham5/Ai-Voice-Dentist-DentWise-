import { SignInButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import DashboardClient from "@/components/dashboard/DashboardClient";
import { Button } from "@/components/ui/button";
import { syncUser } from "@/lib/actions/users";

async function DashboardPage() {
  const user = await currentUser();

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold">Authentication Required</h1>
          <p className="text-sm text-muted-foreground">
            You must be signed in to view your dental dashboard and appointment
            history.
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
          <Link href="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return <DashboardClient />;
}

export default DashboardPage;
