'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { sendChatMessage } from '@/lib/api'
import ChatMessage from '@/components/ChatMessage'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function ChatPage() {
  const router = useRouter()
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/auth')
        return
      }

      // Listen for auth changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (!session) {
            router.push('/auth')
          }
        }
      )

      return () => subscription.unsubscribe()
    }

    checkAuth()
  }, [router])

  const handleSend = async () => {
    if (!inputValue.trim() || isGenerating) return

    const userMessage = inputValue.trim()
    setInputValue('')
    setError('')

    // Add user message immediately
    setMessages(prev => [...prev, { text: userMessage, isUser: true }])
    setIsGenerating(true)

    try {
      const response = await sendChatMessage(userMessage)
      
      // Add bot response
      setMessages(prev => [
        ...prev,
        { text: response.answer, isUser: false }
      ])

      // Add source context if available
      if (response.source_context) {
        setMessages(prev => [
          ...prev,
          { text: `Source: ${response.source_context}`, isUser: false, isSource: true }
        ])
      }
    } catch (error) {
      console.error('Chat error:', error)
      
      if (error.message.includes('Unauthorized')) {
        router.push('/auth')
        return
      }
      
      setError(error.message)
      setMessages(prev => [
        ...prev,
        { text: 'Sorry, I encountered an error. Please try again.', isUser: false }
      ])
    } finally {
      setIsGenerating(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-[#F5EFE6] flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-800">EPFO Bot</h1>
          <button
            onClick={handleSignOut}
            className="text-[#6D94C5] hover:text-[#5a7ba8] text-sm font-medium"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-8">
              <p className="text-lg mb-2">Welcome to EPFO Bot!</p>
              <p>Ask me anything about EPFO services and I'll help you out.</p>
            </div>
          )}
          
          {messages.map((message, index) => (
            <ChatMessage
              key={index}
              message={message.text}
              isUser={message.isUser}
            />
          ))}
          
          {isGenerating && <LoadingSpinner />}
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex space-x-3">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              disabled={isGenerating}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6D94C5] focus:border-transparent disabled:bg-gray-100"
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isGenerating}
              className="bg-[#6D94C5] hover:bg-[#5a7ba8] disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
