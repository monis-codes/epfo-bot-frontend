"use client"

import type React from "react"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client" // keep same auth check pattern
import { sendChatMessage } from "@/lib/api" // keep same API
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  Copy,
  ThumbsUp,
  ThumbsDown,
  LogOut,
  Plus,
  MessageSquare,
  Paperclip,
  Mic,
  BookOpen,
  Send,
  Music,
  HelpCircle,
  PiggyBank,
  Shovel as Shoe,
} from "lucide-react"

type Role = "user" | "assistant"
type Feedback = "up" | "down" | undefined

type ChatMessageItem = {
  id: string
  role: Role
  content: string
  sources?: string[] // expandable citations
  feedback?: Feedback
}

type ChatSession = {
  id: string
  title: string
  createdAt: number
  messages: ChatMessageItem[]
}

export default function ChatPage() {
  const router = useRouter()
  const [messages, setMessages] = useState<ChatMessageItem[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState("")
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)

  const scrollRef = useRef<HTMLDivElement>(null)

  // ----------------- Auth: keep same logic as user's working code -----------------
  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        router.push("/auth")
        return
      }

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!session) router.push("/auth")
      })

      return () => subscription.unsubscribe()
    }

    checkAuth()
  }, [router])

  // ----------------- Theme overrides from ui-QmBEe.ts (Fintech Dark) -----------------
  const themeVars = useMemo(
    () =>
      ({
        ["--background"]: "#111827",
        ["--foreground"]: "#F9FAFB",
        ["--card"]: "#1F2937",
        ["--card-foreground"]: "#F9FAFB",
        ["--popover"]: "#1F2937",
        ["--popover-foreground"]: "#F9FAFB",
        ["--primary"]: "#3B82F6",
        ["--primary-foreground"]: "#0B1220",
        ["--secondary"]: "#111827",
        ["--secondary-foreground"]: "#F9FAFB",
        ["--muted"]: "#1F2937",
        ["--muted-foreground"]: "#9CA3AF",
        ["--accent"]: "#1F2937",
        ["--accent-foreground"]: "#F9FAFB",
        ["--border"]: "#1F2937",
        ["--input"]: "#1F2937",
        ["--ring"]: "#3B82F6",
      }) as React.CSSProperties,
    [],
  )

  // ----------------- Local Storage chat sessions (simple persistence) -----------------
  useEffect(() => {
    try {
      const raw = localStorage.getItem("epfo_sessions")
      if (raw) {
        const parsed: ChatSession[] = JSON.parse(raw)
        setSessions(parsed)
        if (parsed.length) {
          setCurrentSessionId(parsed[0].id)
          setMessages(parsed[0].messages)
        } else {
          createNewSession()
        }
      } else {
        createNewSession()
      }
    } catch {
      createNewSession()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const persistSessions = (next: ChatSession[]) => {
    setSessions(next)
    localStorage.setItem("epfo_sessions", JSON.stringify(next))
  }

  const createNewSession = () => {
    const id = crypto.randomUUID()
    const newSession: ChatSession = {
      id,
      title: "New conversation",
      createdAt: Date.now(),
      messages: [],
    }
    const next = [newSession, ...sessions]
    persistSessions(next)
    setCurrentSessionId(id)
    setMessages([])
  }

  const updateCurrentSession = (updater: (s: ChatSession) => ChatSession) => {
    if (!currentSessionId) return
    const next = sessions.map((s) => (s.id === currentSessionId ? updater(s) : s))
    persistSessions(next)
  }

  const setTitleFromFirstMessage = (first: string) => {
    updateCurrentSession((s) => ({
      ...s,
      title: first.slice(0, 60) + (first.length > 60 ? "…" : ""),
    }))
  }

  // ----------------- Helpers -----------------
  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
    })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isGenerating])

  const examplePrompts = [
    "Upcoming music festivals near me",
    "What is a high yield savings account?",
    "What is Perplexity AI?",
    "Best running shoes 2024",
  ]

  // ----------------- Typing/streaming simulation -----------------
  const typeOutAssistant = async (full: string, sources?: string[]) => {
    const id = crypto.randomUUID()
    setMessages((prev) => [...prev, { id, role: "assistant", content: "" }])

    // Persist blank assistant message first
    updateCurrentSession((s) => ({
      ...s,
      messages: [...s.messages, { id, role: "assistant", content: "" }],
    }))

    // type-out effect (client-side)
    const chunkSize = Math.max(2, Math.floor(full.length / 80)) // adaptive
    for (let i = 0; i < full.length; i += chunkSize) {
      const nextChunk = full.slice(0, i + chunkSize)
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: nextChunk } : m)))
      updateCurrentSession((s) => ({
        ...s,
        messages: s.messages.map((m) => (m.id === id ? { ...m, content: nextChunk } : m)),
      }))
      await new Promise((r) => setTimeout(r, 15))
    }

    // attach sources at end
    if (sources && sources.length) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, sources } : m)))
      updateCurrentSession((s) => ({
        ...s,
        messages: s.messages.map((m) => (m.id === id ? { ...m, sources } : m)),
      }))
    }
  }

  // ----------------- Actions -----------------
  const handleSend = async () => {
    if (!inputValue.trim() || isGenerating) return

    const userMessage = inputValue.trim()
    setInputValue("")
    setError("")

    const userId = crypto.randomUUID()
    const userItem: ChatMessageItem = { id: userId, role: "user", content: userMessage }
    setMessages((prev) => [...prev, userItem])
    updateCurrentSession((s) => ({ ...s, messages: [...s.messages, userItem] }))
    if (!sessions.find((s) => s.id === currentSessionId)?.messages.length) {
      setTitleFromFirstMessage(userMessage)
    }

    setIsGenerating(true)
    try {
      const response = await sendChatMessage(userMessage)
      const sources = response?.source_context ? [String(response.source_context)] : undefined
      await typeOutAssistant(String(response?.answer ?? ""), sources)
    } catch (err: any) {
      console.error("Chat error:", err)
      const msg = String(err?.message || "Unknown error")
      if (msg.includes("Unauthorized")) {
        router.push("/auth")
        return
      }
      setError(msg)
      // graceful assistant message
      const errId = crypto.randomUUID()
      const errItem: ChatMessageItem = {
        id: errId,
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
      }
      setMessages((prev) => [...prev, errItem])
      updateCurrentSession((s) => ({ ...s, messages: [...s.messages, errItem] }))
    } finally {
      setIsGenerating(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
  }

  // ----------------- Sidebar & session switching -----------------
  const switchSession = (id: string) => {
    const target = sessions.find((s) => s.id === id)
    if (!target) return
    setCurrentSessionId(id)
    setMessages(target.messages)
    setError("")
    setIsGenerating(false)
  }

  // ----------------- UI Helpers -----------------
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // ignore
    }
  }

  const setFeedback = (id: string, value: Feedback) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, feedback: value } : m)))
    updateCurrentSession((s) => ({
      ...s,
      messages: s.messages.map((m) => (m.id === id ? { ...m, feedback: value } : m)),
    }))
  }

  // ----------------- Inline UI-only components -----------------
  function MessageBubble({
    item,
  }: {
    item: ChatMessageItem
  }) {
    const isUser = item.role === "user"
    return (
      <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
        <div
          className={`max-w-[80%] rounded-xl border border-border px-4 py-3 ${
            isUser ? "bg-primary text-primary-foreground" : "bg-card text-card-foreground"
          }`}
        >
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
          </div>

          {/* Sources (expandable) */}
          {!isUser && item.sources && item.sources.length > 0 && (
            <details className="mt-3 group">
              <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">Sources</summary>
              <div className="mt-2 space-y-2">
                {item.sources.map((s, idx) => (
                  <p key={idx} className="text-xs text-muted-foreground leading-relaxed">
                    {s}
                  </p>
                ))}
              </div>
            </details>
          )}

          {/* Actions */}
          {!isUser && (
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => copyToClipboard(item.content)}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs bg-secondary text-secondary-foreground hover:opacity-90 transition"
                aria-label="Copy response"
                title="Copy"
              >
                <Copy size={14} />
                Copy
              </button>
              <div className="ml-1 flex items-center gap-1">
                <button
                  onClick={() => setFeedback(item.id, item.feedback === "up" ? undefined : "up")}
                  className={`rounded-md p-1 transition ${item.feedback === "up" ? "bg-primary/20" : "bg-secondary"}`}
                  aria-label="Thumbs up"
                  title="Helpful"
                >
                  <ThumbsUp size={14} />
                </button>
                <button
                  onClick={() => setFeedback(item.id, item.feedback === "down" ? undefined : "down")}
                  className={`rounded-md p-1 transition ${item.feedback === "down" ? "bg-primary/20" : "bg-secondary"}`}
                  aria-label="Thumbs down"
                  title="Not helpful"
                >
                  <ThumbsDown size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  function TypingIndicator() {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <div className="relative flex h-2 w-2">
          <span className="absolute inline-block h-2 w-2 animate-pulse rounded-full bg-primary/80" />
        </div>
        <span>Providentia is typing…</span>
      </div>
    )
  }

  // ----------------- Render -----------------
  return (
    <div style={themeVars} className="min-h-screen bg-background text-foreground flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card">
        <div className="px-4 py-4 flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-2">
            <MessageSquare size={18} />
            <span className="text-sm font-medium">Conversations</span>
          </div>
          <button
            onClick={createNewSession}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs bg-secondary hover:opacity-90 transition"
            aria-label="New chat"
          >
            <Plus size={14} />
            New
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto">
          <ul className="p-2">
            {sessions.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => switchSession(s.id)}
                  className={`w-full text-left rounded-md px-3 py-2 text-sm transition ${
                    s.id === currentSessionId ? "bg-primary/15" : "hover:bg-secondary"
                  }`}
                  title={s.title}
                >
                  {s.title || "Untitled"}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="px-4 py-4 border-t border-border">
          <button
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm bg-secondary hover:opacity-90 transition md:hidden"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card">
          <div className="mx-auto max-w-4xl px-4 py-4 flex items-center justify-between">
            <h1 className="text-sm font-semibold tracking-tight">Providentia</h1>
            <button
              onClick={handleSignOut}
              className="text-sm rounded-md px-3 py-2 bg-secondary text-secondary-foreground hover:opacity-90 transition md:hidden"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-4xl px-4 py-6 space-y-4">
            {/* Welcome state with reference-style hero and prompt cards */}
            {messages.length === 0 && !isGenerating && (
              <div className="mt-2">
                <h2 className="text-center text-2xl md:text-3xl font-semibold">What can I help with?</h2>
                <div className="mt-6 grid gap-3 md:grid-cols-2">
                  {examplePrompts.map((p, idx) => (
                    <button
                      key={p}
                      onClick={() => setInputValue(p)}
                      className="group flex items-center justify-between rounded-xl border border-border bg-card px-4 py-4 text-left transition hover:bg-secondary"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-9 w-9 items-center justify-center rounded-lg"
                          style={{ background: ["#EDE9FE", "#FEF9C3", "#DBEAFE", "#FCE7F3"][idx % 4] }}
                        >
                          {idx === 0 ? (
                            <Music size={18} />
                          ) : idx === 1 ? (
                            <PiggyBank size={18} />
                          ) : idx === 2 ? (
                            <HelpCircle size={18} />
                          ) : (
                            <Shoe size={18} />
                          )}
                        </div>
                        <span className="text-sm">{p}</span>
                      </div>
                      <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                        +
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <MessageBubble key={m.id} item={m} />
            ))}

            {isGenerating && <TypingIndicator />}

            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Input bar with actions row and counter like the reference */}
        <div className="border-t border-border bg-card">
          <div className="mx-auto max-w-4xl px-4 py-4">
            <div className="rounded-2xl border border-primary/50 p-3">
              <div className="flex items-end gap-3">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value.slice(0, 3000))}
                  onKeyDown={handleKeyDown}
                  placeholder="What do you want to know?"
                  disabled={isGenerating}
                  rows={1}
                  className="flex-1 resize-none rounded-lg border border-border bg-background px-4 py-2 leading-6 focus:outline-none focus:ring-2 focus:ring-primary/60 disabled:opacity-50"
                />
                <button
                  onClick={handleSend}
                  disabled={!inputValue.trim() || isGenerating}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                >
                  <Send size={16} />
                  Send
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1">
                    <Paperclip size={14} /> Attach
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mic size={14} /> Voice Message
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen size={14} /> Browse Prompts
                  </span>
                </div>
                <span>{inputValue.length} / 3000</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <aside className="hidden lg:flex w-72 flex-col border-l border-border bg-card">
        <div className="px-4 py-4 flex items-center justify-between border-b border-border">
          <span className="text-sm font-medium">Projects ({sessions.length})</span>
          <button
            onClick={createNewSession}
            className="rounded-md px-2 py-1 text-xs bg-secondary hover:opacity-90 transition"
          >
            New
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <ul className="p-3 space-y-2">
            {sessions.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => switchSession(s.id)}
                  className={`w-full text-left rounded-lg border border-border bg-background px-3 py-2 text-sm transition ${
                    s.id === currentSessionId ? "ring-1 ring-primary/50" : "hover:bg-secondary"
                  }`}
                >
                  <div className="truncate">{s.title || "Untitled"}</div>
                  <div className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {(s.messages[0]?.content || "").slice(0, 80)}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}
