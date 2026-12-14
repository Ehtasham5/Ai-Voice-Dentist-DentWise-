import { SignUpButton } from "@clerk/nextjs";
import {
  CalendarIcon,
  CheckCircle2Icon,
  MicIcon,
  ShieldCheckIcon,
} from "lucide-react";
import Link from "next/link";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import HowItWorks from "@/components/landing/HowItWorks";
import WhatToAsk from "@/components/landing/WhatToAsk";
import { Button } from "@/components/ui/button";

const workflowHighlights = [
  {
    title: "Real-Time Voice Guidance",
    description:
      "Speak naturally with DentWise AI over WebRTC audio to understand symptoms, preventive care, and preparation before visiting a clinic.",
    icon: MicIcon,
  },
  {
    title: "Live Slot Booking",
    description:
      "Browse active specialists, pick a date and open time slot with duplicate-booking protection, and receive instant confirmation.",
    icon: CalendarIcon,
  },
  {
    title: "Privacy-First Sessions",
    description:
      "Voice consultation transcripts stay ephemeral in your browser session—never persisted in our database or logged by default.",
    icon: ShieldCheckIcon,
  },
] as const;

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* HERO BANNER */}
      <section className="relative pt-32 pb-16 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-muted/5 to-primary/5">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)] opacity-20" />
        </div>
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/10 to-primary/5 rounded-full border border-primary/20 backdrop-blur-sm">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-sm font-medium text-primary">
              How DentWise Works
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            <span className="bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
              From instant AI guidance to{" "}
            </span>
            <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              verified dental care
            </span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            See how DentWise connects 24/7 AI voice triage with seamless
            in-clinic appointment scheduling in three simple steps.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <SignUpButton mode="modal">
              <Button size="lg">
                <MicIcon className="mr-2 size-4" />
                Start Free Account
              </Button>
            </SignUpButton>
            <Link href="/pricing">
              <Button size="lg" variant="outline">
                View Plans &amp; Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <HowItWorks />

      {/* PLATFORM HIGHLIGHTS */}
      <section className="py-12 px-6 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-3 gap-6">
          {workflowHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-gradient-to-br from-card/90 to-card/60 backdrop-blur-xl rounded-3xl p-8 border border-border/50 hover:border-primary/30 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                  <span>{item.title}</span>
                  <CheckCircle2Icon className="w-4 h-4 text-primary shrink-0" />
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <WhatToAsk />
      <CTA />
      <Footer />
    </div>
  );
}
