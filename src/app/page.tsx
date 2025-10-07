"use client"

import React, { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Menu, X, Linkedin } from "lucide-react"

// --- Reusable Button Component ---
// SUGGESTION: Move this to its own file, e.g., components/ui/Button.tsx
const Button = ({
  onClick,
  children,
  variant = "primary",
  size = "normal",
}: {
  onClick: () => void
  children: React.ReactNode
  variant?: "primary" | "secondary"
  size?: "normal" | "large"
}) => {
  const baseClasses = "rounded-lg font-semibold transition-all duration-300"
  const sizeClasses =
    size === "large" ? "px-6 py-3 text-lg" : "px-4 py-2 text-sm"

  const variantClasses =
    variant === "primary"
      ? "bg-[#0077b6] text-white hover:bg-[#005a8d] shadow-md hover:shadow-lg"
      : "bg-transparent text-[#0077b6] hover:bg-[#caf0f8]"

  return (
    <button onClick={onClick} className={`${baseClasses} ${sizeClasses} ${variantClasses}`}>
      {children}
    </button>
  )
}

// --- Main Page Component ---
export default function LandingPage() {
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
    setIsMenuOpen(false)
  }

  // Animation variants for hero section elements
  const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
  }

  return (
    <main className="min-h-screen bg-white text-[#03045e]">
      {/* 1. Sticky Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.svg" alt="Company Logo" width={28} height={28} />
            <span className="font-bold text-xl">YourApp</span>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            <button onClick={() => scrollTo("how_it_works_section")} className="text-sm font-medium hover:text-[#0077b6] transition-colors">
              How It Works
            </button>
            <button onClick={() => scrollTo("footer")} className="text-sm font-medium hover:text-[#0077b6] transition-colors">
              Contact Us
            </button>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Button onClick={() => router.push("/auth")} variant="secondary">
              Login
            </Button>
            <Button onClick={() => router.push("/auth")} variant="primary">
              Get Started
            </Button>
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden flex flex-col items-center gap-4 py-4 border-t border-gray-200 bg-white"
          >
            <button onClick={() => scrollTo("how_it_works_section")} className="font-medium">How It Works</button>
            <button onClick={() => scrollTo("footer")} className="font-medium">Contact Us</button>
            <div className="flex w-full flex-col gap-2 px-6 pt-2">
               <Button onClick={() => router.push("/auth")} variant="secondary">Login</Button>
               <Button onClick={() => router.push("/auth")} variant="primary">Get Started</Button>
            </div>
          </motion.div>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className="mx-auto max-w-6xl px-6 py-20 md:py-32 text-center">
        <motion.h1
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-4xl md:text-6xl font-extrabold tracking-tight"
        >
          A Big, Catchy Title About Your Product
        </motion.h1>
        <motion.p
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="mt-4 max-w-2xl mx-auto text-lg text-gray-600"
        >
          A brief, compelling subtitle explaining the value proposition.
        </motion.p>
        <motion.div
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="mt-10"
        >
          <Button onClick={() => router.push("/auth")} variant="primary" size="large">
            Get Started for Free
          </Button>
        </motion.div>
      </section>

      {/* 3. How It Works Section */}
      <section id="how_it_works_section" className="mx-auto max-w-6xl px-6 py-20 bg-[#fafbff]">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold">How It Works</h2>
          <p className="mt-4 text-gray-600">
            A short description of the process or features, highlighting the simplicity and efficiency of your product.
          </p>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mt-12"
        >
          {/* <Image
            src="https://www.google.com/url?sa=i&url=https%3A%2F%2Fwww.idfcfirstbank.com%2Ffinfirst-blogs%2Ffinance%2Fwhat-is-pf-employee-provident-fund&psig=AOvVaw3xV7-W05gDQBgcMoWIHVVs&ust=1759932632923000&source=images&cd=vfe&opi=89978449&ved=0CBUQjRxqFwoTCMDC5Y2ikpADFQAAAAAdAAAAABAE"
            alt="App dashboard screenshot"
            width={1200}
            height={780}
            className="rounded-xl shadow-2xl ring-1 ring-gray-900/10"
          /> */}
        </motion.div>
      </section>

      {/* 4. Footer */}
      <footer id="footer" className="bg-[#03045e] text-white">
        <div className="mx-auto max-w-6xl px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          <div>
            <h3 className="font-semibold tracking-wide text-[#90e0ef]">Office Location</h3>
            <p className="mt-4 text-gray-300">
              Your full office address here,<br />
              City, State, Zip Code
            </p>
          </div>
          <div>
            <h3 className="font-semibold tracking-wide text-[#90e0ef]">Contact Us</h3>
            <ul className="mt-4 space-y-2 text-gray-300">
              <li>Email: <a href="mailto:your.email@example.com" className="hover:text-white">your.email@example.com</a></li>
              <li>Phone: <a href="tel:+11234567890" className="hover:text-white">+1 (123) 456-7890</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold tracking-wide text-[#90e0ef]">Social</h3>
            <div className="mt-4 flex justify-center md:justify-start">
              <a href="https://www.linkedin.com/in/yourprofile" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white">
                <Linkedin size={24} />
              </a>
              {/* Add other social icons here */}
            </div>
          </div>
        </div>
        <div className="border-t border-[#0077b6]/20">
            <p className="text-center text-sm text-gray-400 py-6">
              © {new Date().getFullYear()} YourApp. All Rights Reserved.
            </p>
        </div>
      </footer>
    </main>
  )
}