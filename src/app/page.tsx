import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"

// SEO metadata for the landing page
export const metadata: Metadata = {
  title: "Sync.ai — Collaborate smarter with streamlined workflow",
  description:
    "Automate routine tasks, align teams, and get to results faster. Privacy and security at every step of integration.",
  openGraph: {
    type: "website",
    url: "https://example.com",
    title: "Sync.ai — Collaborate smarter with streamlined workflow",
    description:
      "Automate routine tasks, align teams, and get to results faster. Privacy and security at every step of integration.",
    images: ["/images/hero-reference.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sync.ai — Collaborate smarter with streamlined workflow",
    description:
      "Automate routine tasks, align teams, and get to results faster. Privacy and security at every step of integration.",
    images: ["/images/hero-reference.png"],
    site: "@yourhandle",
  },
}

function NavbarInline() {
  return (
    <header className="sticky top-0 z-30 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="h-5 w-5 rounded bg-primary" aria-hidden />
          <span className="text-sm font-semibold">sync.ai</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground">
            How it works
          </a>
          <a href="#product" className="text-sm text-muted-foreground hover:text-foreground">
            Product
          </a>
          <a href="#docs" className="text-sm text-muted-foreground hover:text-foreground">
            Docs
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/auth"
            className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Sign in
          </Link>
          <Link
            href="/auth"
            className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  )
}

function HeroSection() {
  return (
    <section id="hero" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="h-64 rounded-[48px] bg-[radial-gradient(60%_60%_at_50%_-10%,oklch(0.97_0_0)_0%,transparent_60%)]" />
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 py-16 text-center md:py-24">
        <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">
          Collaborate smarter with
          <span className="text-primary"> streamlined workflow</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          Automate routine tasks, align teams, and get to results faster. Privacy and security at every step of
          integration.
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href="/auth"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Get a demo →
          </Link>
          <a href="#how-it-works" className="text-sm font-medium underline-offset-4 hover:underline">
            How it works
          </a>
        </div>

        <div className="relative mx-auto mt-12 w-full max-w-4xl">
          <Image
            src="/images/hero-reference.png"
            alt="Product overview cards"
            width={1440}
            height={900}
            className="mx-auto rounded-xl border shadow-lg"
            priority={false}
          />
        </div>
      </div>
    </section>
  )
}

function HowItWorksSection() {
  const steps = [
    { title: "Connect tools", desc: "Integrate your calendar, docs, and tasks in minutes." },
    { title: "Automate flows", desc: "Create easy automations to remove the busywork." },
    { title: "Collaborate", desc: "Keep teams aligned with shared context and summaries." },
  ]
  return (
    <section id="how-it-works" className="border-t bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-semibold md:text-3xl">How it works</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">
          Plug in your tools, set up automations, and collaborate with clarity.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.title} className="rounded-xl border bg-card p-5 shadow-sm">
              <div className="mb-3 h-10 w-10 rounded-full bg-primary/10" aria-hidden />
              <h3 className="text-lg font-medium">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function FooterSection() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-5 w-5 rounded bg-primary" aria-hidden />
              <span className="text-sm font-semibold">sync.ai</span>
            </div>
            <p className="text-sm text-muted-foreground">Privacy and security at every step of integration.</p>
          </div>
          <div>
            <div className="text-sm font-semibold">Product</div>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#hero" className="hover:text-foreground">
                  Overview
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-foreground">
                  How it works
                </a>
              </li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold">Company</div>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-foreground">
                  About
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Careers
                </a>
              </li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold">Resources</div>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-foreground">
                  Docs
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Support
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t pt-6 text-xs text-muted-foreground">© {new Date().getFullYear()} Sync.ai</div>
      </div>
    </footer>
  )
}

export default function HomePage() {
  return (
    <main>
      <NavbarInline />
      <HeroSection />
      <HowItWorksSection />
      <FooterSection />
    </main>
  )
}
