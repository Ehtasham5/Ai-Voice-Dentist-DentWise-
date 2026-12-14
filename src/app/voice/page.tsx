import { SignInButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import VoiceConsultationClient from "@/components/voice/VoiceConsultationClient";
import { VAPI_API_KEY, VAPI_ASSISTANT_ID } from "@/lib/vapi";

async function VoicePage() {
  const user = await currentUser();

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold">Sign In for Voice Consultation</h1>
          <p className="text-sm text-muted-foreground">
            Please sign in to start a live AI voice dental consultation.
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

  return (
    <VoiceConsultationClient
      vapiPublicKey={VAPI_API_KEY}
      assistantId={VAPI_ASSISTANT_ID}
      userFirstName={user.firstName ?? "there"}
    />
  );
}

export default VoicePage;
