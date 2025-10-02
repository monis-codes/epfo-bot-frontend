'use client'

import { useRouter } from 'next/navigation'

export default function HomePage() {
  const router = useRouter()

  const handleGetStarted = () => {
    router.push('/auth')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-8">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-4">
            Welcome to EPFO Bot
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8">
            Get instant answers to your EPFO-related questions with our intelligent chat assistant.
          </p>
        </div>
        
        <div className="space-y-4">
          <button
            onClick={handleGetStarted}
            className="bg-[#6D94C5] hover:bg-[#5a7ba8] text-white font-semibold py-4 px-8 rounded-lg shadow-lg transition-colors duration-200 text-lg"
          >
            Get Started
          </button>
          
          <div className="text-sm text-gray-500">
            Sign in with Google to continue
          </div>
        </div>
      </div>
    </div>
  )
}
