import Image from "next/image";
import Link from "next/link";

function Footer() {
  return (
    <footer className="px-6 py-12 border-t bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/logo.png"
                alt="DentWise Logo"
                width={32}
                height={32}
                className="w-8 h-8"
              />
              <span className="font-semibold text-lg">DentWise</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              AI-powered dental assistance that actually helps.
            </p>
          </div>

          <div>
            <h4 className="font-medium mb-3">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/how-it-works" className="hover:text-foreground">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-foreground">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-foreground">
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/appointments" className="hover:text-foreground">
                  Book appointment
                </Link>
              </li>
              <li>
                <Link href="/voice" className="hover:text-foreground">
                  Voice assistant
                </Link>
              </li>
              <li>
                <Link href="/pro" className="hover:text-foreground">
                  Plans &amp; Pro
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium mb-3">Trust</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/about#privacy" className="hover:text-foreground">
                  Privacy &amp; AI safety
                </Link>
              </li>
              <li>
                <Link href="/about#care" className="hover:text-foreground">
                  Verified specialists
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-foreground">
                  Consultation flow
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>
            &copy; 2026 DentWise. Built for real people with real dental
            questions.
          </p>
        </div>
      </div>
    </footer>
  );
}
export default Footer;
