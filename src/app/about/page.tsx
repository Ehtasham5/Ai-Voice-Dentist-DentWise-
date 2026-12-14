import { SignUpButton } from "@clerk/nextjs";
import {
  CalendarIcon,
  HeartHandshakeIcon,
  MicIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StethoscopeIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import { Button } from "@/components/ui/button";

const pillars = [
  {
    id: "care",
    title: "Built Around Patient Clarity",
    description:
      "Dental questions often happen outside clinic hours. DentWise gives patients calm, structured answers before they step into the chair.",
    icon: HeartHandshakeIcon,
  },
  {
    id: "doctors",
    title: "Verified Dental Specialists",
    description:
      "Every appointment slot on DentWise connects directly to active, vetted doctors with transparent availability and zero double-booking.",
    icon: StethoscopeIcon,
  },
  {
    id: "privacy",
    title: "Ephemeral Voice Privacy",
    description:
      "Voice consultation transcripts stay in your live browser session only—never saved to PostgreSQL or logged by default.",
    icon: ShieldCheckIcon,
  },
] as const;

const stats = [
  { value: "24/7", label: "AI Dental Guidance" },
  { value: "1,200+", label: "Patients Supported" },
  { value: "4.9/5", label: "Patient Rating" },
  { value: "30 min", label: "Standard Visit Slots" },
] as const;

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* HERO */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-muted/5 to-primary/5">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)] opacity-20" />
        </div>
        <div className="absolute top-20 right-1/4 w-72 h-72 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/10 to-primary/5 rounded-full border border-primary/20 backdrop-blur-sm">
              <SparklesIcon className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                About DentWise
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
              <span className="bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                Making modern dental care{" "}
              </span>
              <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                accessible anytime
              </span>
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
              DentWise combines conversational AI voice guidance with real-time
              dental clinic scheduling so patients get clear guidance quickly
              and book the right specialist without friction.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <SignUpButton mode="modal">
                <Button size="lg">
                  <MicIcon className="mr-2 size-4" />
                  Get Started Free
                </Button>
              </SignUpButton>
              <Link href="/how-it-works">
                <Button size="lg" variant="outline">
                  <CalendarIcon className="mr-2 size-4" />
                  See How It Works
                </Button>
              </Link>
            </div>
          </div>

          <div className="bg-gradient-to-br from-card/90 to-card/60 backdrop-blur-xl rounded-3xl p-8 border border-border/50 flex items-center justify-center">
            <Image
              src="/brain.png"
              alt="DentWise AI Dental Intelligence"
              width={420}
              height={420}
              className="w-full max-w-sm h-auto object-contain"
            />
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="px-6 pb-16 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-gradient-to-br from-card/90 to-card/60 rounded-3xl p-6 border border-border/50 text-center"
            >
              <div className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MISSION & TRUST PILLARS */}
      <section className="py-16 px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            <span className="bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
              Why patients trust{" "}
            </span>
            <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              DentWise
            </span>
          </h2>
          <p className="text-muted-foreground">
            Designed to complement licensed dentists—helping patients ask better
            questions and arrive prepared.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.id}
                id={pillar.id}
                className="bg-gradient-to-br from-card/90 to-card/60 backdrop-blur-xl rounded-3xl p-8 border border-border/50 hover:border-primary/30 transition-all duration-300 space-y-4"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold">{pillar.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <CTA />
      <Footer />
    </div>
  );
}
