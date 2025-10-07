"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

// --- Supabase and API Imports ---
import { createClient } from "@/lib/supabase/client"
import { sendChatMessage } from "@/lib/api"

// --- UI Imports ---
import {
  LogOut,
  Plus,
  MessageSquare,
  Send,
  Menu,
} from "lucide-react"

// --- Types ---
type ChatRole = "user" | "assistant"
type ChatMessageItem = {
  id: string
  role: ChatRole
  content: string
  sources?: string[]
}
type ChatSession = {
  id: string
  title: string
  createdAt: number
  messages: ChatMessageItem[]
}

// --- Local Storage Helpers (Unchanged) ---
const SESSIONS_KEY = "chat_sessions_v2"
const ACTIVE_ID_KEY = "chat_active_id_v2"
function loadSessions(): ChatSession[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(SESSIONS_KEY)
    return raw ? (JSON.parse(raw) as ChatSession[]) : []
  } catch {
    return []
  }
}
function saveSessions(s: ChatSession[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(s))
}
function loadActiveId(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(ACTIVE_ID_KEY)
}
function saveActiveId(id: string) {
  if (typeof window === "undefined") return
  localStorage.setItem(ACTIVE_ID_KEY, id)
}

// =================================================================
// --- UI Components ---
// =================================================================

function Sidebar({
  sessions,
  activeId,
  onSelect,
  onNew,
  onSignOut,
  isOpen,
  onClose,
}: {
  sessions: ChatSession[]
  activeId: string | null
  onSelect: (id: string) => void
  onNew: () => void
  onSignOut: () => void
  isOpen: boolean
  onClose: () => void
}) {
  const sortedSessions = useMemo(() => {
    return [...sessions].sort((a, b) => b.createdAt - a.createdAt)
  }, [sessions])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: "0%" }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed left-0 top-0 z-40 flex h-full w-72 flex-col border-r border-gray-200 bg-white p-4 text-[#03045e] md:static md:w-64 md:shrink-0"
          >
            <Link href="/" className="mb-6 flex items-center justify-center py-2">
              <Image
                src="/logo.svg"
                alt="Company Logo"
                width={32}
                height={32}
                className="mr-2"
              />
              <span className="text-xl font-bold text-[#03045e]">YourApp</span>
            </Link>

            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="text-[#0077b6]" size={20} />
                <span className="text-lg font-semibold">Chats</span>
              </div>
              <button
                onClick={onNew}
                className="flex items-center gap-1.5 rounded-lg border border-[#0077b6]/50 px-3 py-1.5 text-sm font-medium text-[#0077b6] transition-colors hover:bg-[#0077b6]/10"
                aria-label="New chat"
              >
                <Plus size={16} /> New
              </button>
            </div>
            <nav className="flex-1 space-y-1.5 overflow-y-auto pr-1">
              {sortedSessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onSelect(s.id)}
                  className={`w-full truncate rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                    s.id === activeId
                      ? "bg-[#caf0f8] text-[#0077b6]"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {s.title || "New chat"}
                </button>
              ))}
            </nav>
            <div className="mt-4 border-t border-gray-200 pt-4">
              <button
                onClick={onSignOut}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function MessageBubble({ message }: { message: ChatMessageItem }) {
  const isUser = message.role === "user"
  const variants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="visible"
      transition={{ duration: 0.3 }}
      className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm md:max-w-[75%] ${
          isUser ? "bg-[#0077b6] text-white" : "bg-[#caf0f8] text-[#03045e]"
        }`}
      >
        <div className="prose prose-sm max-w-none whitespace-pre-wrap text-current">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
        </div>
      </div>
    </motion.div>
  )
}

function MessageSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex justify-start"
    >
      <div className="flex max-w-[75%] items-center space-x-2 rounded-2xl bg-[#caf0f8] px-4 py-3">
        <div className="h-2 w-2 animate-pulse rounded-full bg-[#00b4d8]"></div>
        <div className="h-2 w-2 animate-pulse rounded-full bg-[#00b4d8] [animation-delay:0.2s]"></div>
        <div className="h-2 w-2 animate-pulse rounded-full bg-[#00b4d8] [animation-delay:0.4s]"></div>
      </div>
    </motion.div>
  )
}

function ChatInput({ onSend, disabled }: { onSend: (t: string) => void; disabled: boolean }) {
  const [value, setValue] = useState("")
  const taRef = useRef<HTMLTextAreaElement | null>(null)

  const submit = () => {
    const msg = value.trim()
    if (!msg || disabled) return
    onSend(msg)
    setValue("")
    taRef.current?.focus()
  }

  return (
    <div className="sticky bottom-0 w-full border-t border-gray-200 bg-white/80 p-3 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-3xl items-end gap-3">
        <textarea
          ref={taRef}
          rows={1}
          value={value}
          disabled={disabled}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit() }
          }}
          placeholder="Ask anything..."
          className="min-h-[44px] max-h-48 flex-1 resize-none rounded-lg border border-gray-300 bg-gray-100 px-4 py-2 text-sm text-[#03045e] placeholder:text-gray-500 shadow-sm outline-none focus:border-[#0077b6] focus:ring-2 focus:ring-[#90e0ef]"
        />
        <button
          onClick={submit}
          disabled={disabled || !value.trim()}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0077b6] text-white shadow-md transition-all hover:bg-[#0077b6]/90 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  )
}

const RECOMMENDATIONS = ["What can you do?", "Explain the key features.", "How do I get started?", "Tell me about the pricing."]

// =================================================================
// --- Main Chat Component ---
// =================================================================
export default function ChatPage() {
  const router = useRouter()
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState("")
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const activeSession = useMemo(() => sessions.find((s) => s.id === activeId) ?? null, [sessions, activeId])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const supabase = createClient()
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) router.replace("/auth")
    }
    checkAuth()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { if (!session) router.replace("/auth") })
    return () => { subscription?.unsubscribe() }
  }, [router])

  useEffect(() => {
    const existing = loadSessions()
    if (existing.length === 0) {
      const init: ChatSession = { id: crypto.randomUUID(), title: "New Chat", createdAt: Date.now(), messages: [] }
      setSessions([init])
      setActiveId(init.id)
    } else {
      setSessions(existing)
      setActiveId(loadActiveId() || existing[0].id)
    }
  }, [])

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }) }, [activeSession?.messages, isGenerating])

  useEffect(() => {
    if (sessions.length > 0 && activeId) { saveSessions(sessions); saveActiveId(activeId) }
  }, [sessions, activeId])

  const updateSession = (sessionId: string, updateFn: (session: ChatSession) => ChatSession) => {
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updateFn(s) : s)))
  }

  const newChat = () => {
    const newSession: ChatSession = { id: crypto.randomUUID(), title: "New Chat", createdAt: Date.now(), messages: [] }
    setSessions((prev) => [newSession, ...prev])
    setActiveId(newSession.id)
    setSidebarOpen(false)
  }

  const onSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    localStorage.removeItem(SESSIONS_KEY)
    localStorage.removeItem(ACTIVE_ID_KEY)
    router.replace("/")
  }

  async function handleSend(userMessageContent: string) {
    if (!activeId) return
    setError("")

    const userMessage: ChatMessageItem = { id: crypto.randomUUID(), role: "user", content: userMessageContent }

    updateSession(activeId, (s) => ({
      ...s,
      title: s.messages.length === 0 ? userMessageContent.slice(0, 35) + (userMessageContent.length > 35 ? "..." : "") : s.title,
      messages: [...s.messages, userMessage, { id: "typing-indicator", role: "assistant", content: "" }],
    }))

    setIsGenerating(true)
    try {
      const response = await sendChatMessage(userMessageContent)
      const sources = response?.source_context ? [String(response.source_context)] : undefined

      updateSession(activeId, (s) => {
        const newMessages = s.messages.filter(m => m.id !== "typing-indicator");
        const finalAssistantMessage: ChatMessageItem = { id: crypto.randomUUID(), role: "assistant", content: String(response?.answer ?? ""), sources }
        return { ...s, messages: [...newMessages, finalAssistantMessage] }
      })

    } catch (err: any) {
      console.error("[Chat] Send error:", err)
      setError(err?.message || "An unknown error occurred.")
      updateSession(activeId, (s) => {
        const newMessages = s.messages.filter(m => m.id !== "typing-indicator")
        const errorMsg: ChatMessageItem = { id: crypto.randomUUID(), role: "assistant", content: "Sorry, I encountered an error. Please try again." }
        return { ...s, messages: [...newMessages, errorMsg] }
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <main className="flex h-screen overflow-hidden bg-white text-[#03045e]">
      <div className="hidden md:flex">
        <Sidebar sessions={sessions} activeId={activeId} onSelect={setActiveId} onNew={newChat} onSignOut={onSignOut} isOpen={true} onClose={() => {}} />
      </div>
      <div className="md:hidden">
        <Sidebar sessions={sessions} activeId={activeId} onSelect={(id) => { setActiveId(id); setSidebarOpen(false) }} onNew={newChat} onSignOut={onSignOut} isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
      </div>

      <section className="flex flex-1 flex-col bg-gray-50">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 text-[#03045e]">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 -ml-2 rounded-md hover:bg-gray-100" aria-label="Open menu">
            <Menu size={20} className="text-[#03045e]" />
          </button>
          <h1 className="truncate text-lg font-semibold flex-1 text-center md:text-left md:ml-0">{activeSession?.title || "New Chat"}</h1>
          <div className="w-6 md:hidden" />
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-white">
          <div className="mx-auto w-full max-w-3xl">
            {!activeSession || activeSession.messages.length === 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <AnimatePresence>
                  {RECOMMENDATIONS.map((r, i) => (
                    <motion.button
                      key={r}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      onClick={() => handleSend(r)}
                      className="rounded-xl border border-gray-200 bg-white p-4 text-left text-sm font-medium text-gray-700 transition-all hover:border-[#0077b6]/50 hover:bg-[#caf0f8] hover:shadow-md"
                    >
                      {r}
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <AnimatePresence initial={false}>
                  {activeSession.messages.map((m) =>
                    m.id === "typing-indicator" ? <MessageSkeleton key="typing-skeleton" /> : <MessageBubble key={m.id} message={m} />
                  )}
                </AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 rounded-lg border border-red-400 bg-red-50 p-3 text-sm text-red-700 shadow-sm"
                  >
                    <strong>Error:</strong> {error}. Please try again.
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>
        <ChatInput onSend={handleSend} disabled={isGenerating} />
      </section>
    </main>
  )
}