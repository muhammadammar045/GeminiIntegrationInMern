import { useEffect, useRef, useState } from 'react'
import { useChat } from '../hooks/useChat'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getChatHistory, clearChatHistory, type ChatMessage } from '../api/chatApi'
import { Trash2, Loader2 } from 'lucide-react'

export function ChatBox() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<{ role: string; text: string; id?: string }[]>([])
  const [isThinking, setIsThinking] = useState(false)
  const chatMutation = useChat()
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const suggestions = [
    'Give me a summary of today\'s tech news',
    'Explain closures in JavaScript with examples',
    'Write a polite email to schedule a meeting',
    'Create a study plan for learning NestJS'
  ]

  // Fetch chat history
  const { data: chatHistory, isLoading: isLoadingHistory } = useQuery({
    queryKey: ['chatHistory'],
    queryFn: getChatHistory,
  })

  // Clear chat history mutation
  const clearHistoryMutation = useMutation({
    mutationFn: clearChatHistory,
    onSuccess: () => {
      setMessages([])
    },
  })

  // Load chat history into messages
  useEffect(() => {
    if (chatHistory) {
      const formattedMessages = chatHistory.flatMap((msg: ChatMessage) => [
        { role: 'user', text: msg.prompt, id: msg.id },
        { role: 'bot', text: msg.response, id: msg.id },
      ])
      setMessages(formattedMessages)
    }
  }, [chatHistory])

  // auto-scroll when new messages appear
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage = { role: 'user', text: input }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsThinking(true)

    try {
      const reply = await chatMutation.mutateAsync(input)
      // Push an empty bot message and type it out character-by-character
      const botMessageIndex = messages.length + 1 // after pushing user message
      setMessages((prev) => [...prev, { role: 'bot', text: '' }])

      const fullText = reply || '🤖 No response from AI.'
      let i = 0
      const step = () => {
        i += 1
        const nextText = fullText.slice(0, i)
        setMessages((prev) =>
          prev.map((m, idx) => (idx === botMessageIndex ? { ...m, text: nextText } : m))
        )
        // keep scrolling as we type
        requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }))
        if (i < fullText.length) {
          // adjust delay for natural feel
          const delay = fullText[i - 1] === ' ' ? 0 : 12
          setTimeout(step, delay)
        }
      }
      setTimeout(step, 0)
    } catch (err) {
      console.error(err)
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: '❌ Error contacting AI service.' },
      ])
    } finally {
      setIsThinking(false)
    }
  }

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')

  const convertMarkdownToHtml = (input: string): string => {
    if (!input) return ''

    const lines = input.split(/\r?\n/)
    const html: string[] = []
    let inCodeBlock = false
    let listType: 'ul' | 'ol' | null = null

    const closeList = () => {
      if (listType) {
        html.push(listType === 'ul' ? '</ul>' : '</ol>')
        listType = null
      }
    }

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i]

      // fenced code block start/end
      if (/^```/.test(raw)) {
        if (!inCodeBlock) {
          closeList()
          inCodeBlock = true
          html.push('<pre class="overflow-x-auto rounded-md border border-gray-700 bg-black/40 p-3"><code>')
        } else {
          inCodeBlock = false
          html.push('</code></pre>')
        }
        continue
      }

      if (inCodeBlock) {
        html.push(escapeHtml(raw) + '\n')
        continue
      }

      // horizontal rule
      if (/^\s*---\s*$/.test(raw)) {
        closeList()
        html.push('<hr class="border-gray-700" />')
        continue
      }

      // headings
      const h3 = raw.match(/^###\s+(.+)/)
      if (h3) {
        closeList()
        html.push(`<h3 class="text-base sm:text-lg font-semibold text-gray-100 mt-3">${h3[1]}</h3>`)
        continue
      }
      const h2 = raw.match(/^##\s+(.+)/)
      if (h2) {
        closeList()
        html.push(`<h2 class="text-lg sm:text-xl font-semibold text-gray-100 mt-4">${h2[1]}</h2>`)
        continue
      }
      const h1 = raw.match(/^#\s+(.+)/)
      if (h1) {
        closeList()
        html.push(`<h1 class="text-xl sm:text-2xl font-bold text-gray-100 mt-5">${h1[1]}</h1>`)
        continue
      }

      // ordered list item
      const oli = raw.match(/^\s*\d+\.\s+(.+)/)
      if (oli) {
        if (listType !== 'ol') {
          closeList()
          listType = 'ol'
          html.push('<ol class="list-decimal pl-5 space-y-1">')
        }
        const content = oli[1]
        html.push(`<li>${content}</li>`) // inline md bold/italic handled later
        continue
      }

      // unordered list item
      const uli = raw.match(/^\s*[-*]\s+(.+)/)
      if (uli) {
        if (listType !== 'ul') {
          closeList()
          listType = 'ul'
          html.push('<ul class="list-disc pl-5 space-y-1">')
        }
        const content = uli[1]
        html.push(`<li>${content}</li>`)
        continue
      }

      // paragraph or empty
      if (raw.trim().length === 0) {
        closeList()
        html.push('<br />')
      } else {
        closeList()
        html.push(`<p class="leading-relaxed">${raw}</p>`) // inline md handled after join
      }
    }

    closeList()

    // join and apply inline markdown transforms on the combined string (excluding code blocks)
    let joined = html.join('\n')

    // strong **text**
    joined = joined.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // emphasis *text*
    joined = joined.replace(/(?<!\*)\*(?!\*)([^\n*]+)\*(?!\*)/g, '<em>$1</em>')
    // inline code `code`
    joined = joined.replace(/`([^`]+)`/g, '<code class="bg-black/40 px-1.5 py-0.5 rounded border border-gray-700">$1</code>')

    return joined
  }

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear all chat history?')) {
      clearHistoryMutation.mutate()
    }
  }

  if (isLoadingHistory) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-900 via-gray-950 to-black">
      <div className="mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 max-w-full md:max-w-3xl lg:max-w-4xl xl:max-w-5xl">
         <div className="min-h-[80vh] sm:min-h-[82vh] md:min-h-[84vh] lg:min-h-[86vh] xl:min-h-[88vh] bg-gray-900/70 backdrop-blur rounded-xl sm:rounded-2xl shadow-2xl border border-gray-800 flex flex-col">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-gray-800 flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-100">Gemini Chat</h2>
              <p className="text-[10px] sm:text-xs text-gray-400">Smart, fast, and privacy-friendly</p>
            </div>
            <button
              onClick={handleClearHistory}
              disabled={clearHistoryMutation.isPending || messages.length === 0}
              className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed text-[11px] sm:text-xs shadow-sm"
            >
              {clearHistoryMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Clear
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 sm:space-y-4">
            {messages.length === 0 && (
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <div className="text-6xl mb-3">🤖</div>
                  <p className="text-lg font-medium text-gray-100">Start a conversation</p>
                  <p className="text-sm text-gray-400">Try one of the suggestions below</p>
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={m.id || i} className={`flex items-start gap-2 sm:gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role !== 'user' && (
                  <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-indigo-900/50 border border-indigo-800 flex items-center justify-center text-base sm:text-lg text-indigo-300">🤖</div>
                )}
                <div
                  className={`px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl max-w-[85%] sm:max-w-[75%] shadow prose prose-invert prose-sm sm:prose-base prose-headings:mt-2 prose-headings:mb-2 prose-p:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:my-1 prose-hr:my-3 ${
                    m.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-sm prose-invert'
                      : 'bg-gray-800 text-gray-100 rounded-tl-sm border border-gray-700'
                  } ${
                    m.role === 'bot' && m.text.length > 500 
                      ? 'max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800' 
                      : ''
                  }`}
                  dangerouslySetInnerHTML={{ __html: m.role === 'bot' ? convertMarkdownToHtml(m.text) : convertMarkdownToHtml(escapeHtml(m.text)) }}
                />
                {m.role === 'user' && (
                  <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-indigo-900/40 border border-indigo-800 flex items-center justify-center text-[10px] sm:text-xs font-semibold text-indigo-300">You</div>
                )}
              </div>
            ))}

            {isThinking && (
              <div className="flex items-center gap-2 text-gray-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                AI is Thinking...
              </div>
            )}

            {/* Suggestion chips */}
            {messages.length === 0 && (
              <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="text-left px-3 py-2 rounded-xl border border-gray-800 bg-gray-900/80 hover:border-indigo-800 hover:bg-indigo-950/40 text-sm sm:text-[15px] text-gray-200 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-gray-800 bg-gray-900/70">
            <div className="flex items-center gap-2 sm:gap-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 border border-gray-800 rounded-full px-3 sm:px-4 py-2.5 sm:py-3 outline-none focus:ring-2 focus:ring-indigo-700 focus:border-indigo-700 bg-gray-950/70 text-gray-100 placeholder:text-gray-500 shadow"
                placeholder="Ask anything..."
                disabled={isThinking}
              />
              <button
                type="submit"
                disabled={!input.trim() || isThinking}
                className="bg-indigo-600 text-white px-4 sm:px-5 py-2.5 sm:py-3 rounded-full hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed shadow"
              >
                {isThinking ? (
                  <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                ) : (
                  'Send'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
