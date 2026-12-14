import { CalendarIcon, CrownIcon, LockIcon } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPlanDisplayName, type PlanTier } from "@/lib/subscription";

interface ProPlanRequiredProps {
  planTier: PlanTier;
}

function ProPlanRequired({ planTier }: ProPlanRequiredProps) {
  const currentPlanLabel = getPlanDisplayName(planTier);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-12 pt-28">
        <Card className="border-primary/30 bg-gradient-to-br from-card to-primary/5">
          <CardHeader className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center mx-auto">
              <LockIcon className="w-7 h-7 text-primary" />
            </div>
            <div className="flex items-center justify-center gap-2">
              <Badge variant="outline">Current: {currentPlanLabel}</Badge>
              <Badge>AI Pro Required</Badge>
            </div>
            <CardTitle className="text-2xl md:text-3xl">
              AI Voice Agent is an AI Pro Feature
            </CardTitle>
            <CardDescription className="text-base max-w-xl mx-auto">
              Live AI voice dental consultations are exclusively available on
              the <span className="text-foreground font-medium">AI Pro</span>{" "}
              plan. Free (Simple) and AI Basic plans do not include voice agent
              access.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 pb-6">
            <Link href="/pro">
              <Button size="lg" className="gap-2">
                <CrownIcon className="w-4 h-4" />
                View AI Pro Plan
              </Button>
            </Link>
            <Link href="/appointments">
              <Button size="lg" variant="outline" className="gap-2">
                <CalendarIcon className="w-4 h-4 text-primary" />
                Book an Appointment
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default ProPlanRequired;
