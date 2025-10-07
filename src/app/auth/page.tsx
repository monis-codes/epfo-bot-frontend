"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { createClient } from '@/lib/supabase/client'
import { motion } from "framer-motion"
import { Loader2 } from "lucide-react" // For the loading spinner

// --- SVG Icon for Google ---
// Using an SVG component directly is cleaner than an <img> tag for icons.
const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px" {...props}>
    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.223,0-9.651-3.358-11.297-7.962l-6.571,4.819C9.656,39.663,16.318,44,24,44z"/>
    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C41.386,36.403,44,30.632,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
  </svg>  
);


export default function AuthPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  // This effect checks if the user is already logged in and redirects them.
  // It also handles the redirect back from Google's OAuth flow.
  useEffect(() => {
    const supabase = createClient()
    const checkSession = async () => {
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          router.push('/chat')
        }
    }
    checkSession()
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        router.push('/chat')
      }
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [router])

  const signInWithGoogle = async () => {
    setIsLoading(true)
    setError('')
    const supabase = createClient()
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        // This redirect is where Google sends the user back AFTER they approve.
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setIsLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-xl"
      >
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <Image src="/logo.svg" alt="Company Logo" width={28} height={28} />
          <span className="text-2xl font-bold text-[#03045e]">YourApp</span>
        </Link>
        
        <h1 className="text-center text-2xl font-bold text-[#03045e]">Welcome</h1>
        <p className="mt-2 text-center text-sm text-gray-600">
          Sign in with your Google account to continue.
        </p>

        <div className="mt-8 space-y-4">
          <button
            onClick={signInWithGoogle}
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#03045e] shadow-sm transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <GoogleIcon />
                <span>Sign in with Google</span>
              </>
            )}
          </button>
          
          {error && (
            <p className="text-center text-sm text-red-600">
              {error}
            </p>
          )}

          <Link href="/" className="block pt-2 text-center text-sm text-[#0077b6] underline-offset-4 hover:underline">
            Back to Home
          </Link>
        </div>
      </motion.div>
    </main>
  )
}