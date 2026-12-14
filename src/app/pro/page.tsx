import { SignInButton } from "@clerk/nextjs";
import { auth, currentUser } from "@clerk/nextjs/server";
import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckCircleIcon,
  CrownIcon,
  InfoIcon,
  MicIcon,
} from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  canAccessVoiceAgent,
  getPlanDisplayName,
  getUserPlanTier,
  type PlanTier,
} from "@/lib/subscription";

const plans: Array<{
  tier: PlanTier;
  name: string;
  price: string;
  period: string;
  description: string;
  isFeatured: boolean;
  features: readonly string[];
}> = [
  {
    tier: "free",
    name: "Free",
    price: "$0",
    period: "/month",
    description: "Essential dental appointment booking",
    isFeatured: false,
    features: [
      "Unlimited appointment booking",
      "Find dentists in your area",
      "Basic text chat support",
      "Appointment reminders",
    ],
  },
  {
    tier: "basic",
    name: "AI Basic",
    price: "$9",
    period: "/month",
    description: "Enhanced dental guidance + appointment booking",
    isFeatured: true,
    features: [
      "Everything in Free",
      "AI dental guidance & advice",
      "Symptom assessment",
      "Priority support",
      "Call history & recordings",
    ],
  },
  {
    tier: "pro",
    name: "AI Pro",
    price: "$19",
    period: "/month",
    description: "Full AI Voice Agent & unlimited consultations",
    isFeatured: false,
    features: [
      "Everything in AI Basic",
      "Exclusive AI Voice Agent access (/voice)",
      "Unlimited AI voice calls",
      "Advanced AI dental analysis",
      "Personalized care plans",
      "24/7 priority AI support",
    ],
  },
];

async function ProPage() {
  const [user, { has }] = await Promise.all([currentUser(), auth()]);
  const billingEnabled = false;

  const currentTier: PlanTier = user
    ? getUserPlanTier({ has, publicMetadata: user.publicMetadata })
    : "free";
  const currentPlanLabel = getPlanDisplayName(currentTier);
  const hasVoiceAccess = canAccessVoiceAgent(currentTier);

  return (
    <div className="min-h-screen bg-background">
      {user ? <Navbar /> : null}

      <main
        className={`max-w-7xl mx-auto px-6 py-10 space-y-10 ${
          user ? "pt-24" : "pt-12"
        }`}
      >
        {/* TOP NAVIGATION / BACK LINK */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href={user ? "/dashboard" : "/"}>
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeftIcon className="w-4 h-4" />
              {user ? "Back to Dashboard" : "Back to Home"}
            </Button>
          </Link>

          {!user && (
            <SignInButton mode="modal">
              <Button size="sm">Sign In</Button>
            </SignInButton>
          )}
        </div>

        {/* HERO & CURRENT SUBSCRIPTION STATUS */}
        <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-background p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
                <CrownIcon className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  DentWise Plans &amp; Upgrades
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold">
                Choose your AI dental plan
              </h1>
              <p className="text-muted-foreground max-w-2xl">
                Book appointments for free. Upgrade to{" "}
                <span className="text-foreground font-medium">AI Pro</span> to
                unlock live AI Voice Agent consultations (not available on Free
                or AI Basic plans).
              </p>
            </div>

            <Card className="min-w-[260px] border-border/60 bg-card/90">
              <CardHeader className="pb-2">
                <CardDescription>Current Subscription</CardDescription>
                <CardTitle className="flex items-center justify-between text-xl">
                  <span>{currentPlanLabel}</span>
                  <Badge variant={hasVoiceAccess ? "default" : "secondary"}>
                    Active
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {user
                  ? hasVoiceAccess
                    ? "Your AI Pro plan includes live AI Voice Agent consultations."
                    : "Your current plan includes appointment booking. Upgrade to AI Pro to access the Voice Agent."
                  : "Sign in to view your current dental plan and bookings."}
              </CardContent>
            </Card>
          </div>

          {!billingEnabled && !hasVoiceAccess && (
            <div className="rounded-2xl border border-primary/30 bg-background/70 p-4 flex items-start gap-3">
              <InfoIcon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="text-sm space-y-1">
                <p className="font-medium">Online Upgrades Coming Soon</p>
                <p className="text-muted-foreground">
                  Self-serve checkout for AI Basic and AI Pro is not yet enabled
                  because payment processing has not been connected. No charges
                  are processed on this page.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* PRICING TIERS */}
        <div className="grid lg:grid-cols-3 gap-8">
          {plans.map((plan) => {
            const isCurrent = user
              ? plan.tier === currentTier
              : plan.tier === "free";

            return (
              <Card
                key={plan.name}
                className={`relative flex flex-col justify-between p-2 ${
                  plan.isFeatured
                    ? "border-2 border-primary/40 shadow-xl shadow-primary/10"
                    : "border-border/50"
                }`}
              >
                <div>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-2xl">{plan.name}</CardTitle>
                      {plan.isFeatured && <Badge>Most Popular</Badge>}
                      {isCurrent && (
                        <Badge variant="outline">Current Plan</Badge>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1 pt-2">
                      <span className="text-4xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground text-sm">
                        {plan.period}
                      </span>
                    </div>
                    <CardDescription className="pt-1">
                      {plan.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-3 pt-4">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-start gap-2.5">
                        <CheckCircleIcon className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </CardContent>
                </div>

                <CardFooter className="pt-6 bg-transparent border-t-0">
                  {isCurrent ? (
                    <Link
                      href={
                        plan.tier === "pro"
                          ? "/voice"
                          : user
                            ? "/appointments"
                            : "/"
                      }
                      className="w-full"
                    >
                      <Button variant="secondary" className="w-full">
                        {plan.tier === "pro"
                          ? "Open AI Voice Agent"
                          : user
                            ? "Use Current Plan & Book Visit"
                            : "Get Started Free"}
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      disabled={!billingEnabled}
                      variant={plan.isFeatured ? "default" : "outline"}
                      className="w-full"
                    >
                      Coming Soon
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* HELPFUL NEXT ROUTES */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link href="/appointments">
            <Button variant="outline" className="gap-2">
              <CalendarIcon className="w-4 h-4 text-primary" />
              Book an Appointment
            </Button>
          </Link>
          <Link href="/voice">
            <Button variant="outline" className="gap-2">
              <MicIcon className="w-4 h-4 text-primary" />
              Try Voice Consultation
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}

export default ProPage;
