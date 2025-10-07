"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from '@/lib/supabase/client'

export default function AuthPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')


  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (session) {
        router.push('/chat')
        return
      }

      // Listen for auth changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (session) {
            router.push('/chat')
          }
        }
      )

      return () => subscription.unsubscribe()
    }

    checkAuth()
  }, [router])


 const signInWithGoogle = async () => {
    try {
      setIsLoading(true)
      setError('')
      
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/chat`
        }
      })

      if (error) {
        setError(error.message)
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-56px)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-center">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-primary text-primary-foreground">
            S
          </span>
        </div>
        <h1 className="text-center text-xl font-semibold">Welcome back</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">Sign in to continue</p>

        <div className="mt-6 space-y-3">
          <button
            onClick={signInWithGoogle}
            className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Sign in with Google
          </button>
          <Link href="/" className="block text-center text-sm text-muted-foreground underline-offset-4 hover:underline">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  )
}
