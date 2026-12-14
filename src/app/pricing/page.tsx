import { HelpCircleIcon, ShieldCheckIcon } from "lucide-react";
import Link from "next/link";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import PricingSection from "@/components/landing/PricingSection";
import { Button } from "@/components/ui/button";

const pricingFaqs = [
  {
    question: "Can I book dentist appointments on the Free plan?",
    answer:
      "Yes. Unlimited appointment discovery and booking with active DentWise specialists is completely free with no monthly fee.",
  },
  {
    question: "What is included in AI Basic and AI Pro?",
    answer:
      "Paid tiers expand your access to AI dental consultations, symptom guidance, personalized care plans, and priority support.",
  },
  {
    question: "Can I change or cancel my plan anytime?",
    answer:
      "Yes. You can start on the Free plan immediately and manage your plan directly from your DentWise account.",
  },
  {
    question: "Are my voice consultation transcripts saved?",
    answer:
      "No. Live voice transcripts remain ephemeral in your browser session by default and are not stored in our database.",
  },
] as const;

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="pt-12">
        <PricingSection />
      </div>

      {/* PRICING FAQ */}
      <section className="relative py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/5 to-primary/10 rounded-full border border-primary/10">
            <HelpCircleIcon className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              Pricing Questions
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            <span className="bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
              Everything you need to know
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {pricingFaqs.map((faq) => (
            <div
              key={faq.question}
              className="bg-gradient-to-br from-card/90 to-card/60 backdrop-blur-xl rounded-3xl p-7 border border-border/50 hover:border-primary/30 transition-all duration-300 space-y-2.5"
            >
              <h3 className="font-semibold text-base text-foreground">
                {faq.question}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-background p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm">
            <ShieldCheckIcon className="w-5 h-5 text-primary shrink-0" />
            <span className="text-muted-foreground">
              Already have a DentWise account? Check your active subscription on
              the Pro dashboard.
            </span>
          </div>
          <Link href="/pro" className="shrink-0">
            <Button variant="outline" size="sm">
              Go to Account Plans
            </Button>
          </Link>
        </div>
      </section>

      <CTA />
      <Footer />
    </div>
  );
}
