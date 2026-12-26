import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, Send, Sparkles, X, ShoppingCart } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'sonner'
import { setAiAssistantOpen } from '@/store/uiSlice'
import { addToCart } from '@/features/cart/cartSlice'
import { aiAssistantService, SUGGESTED_PROMPTS } from './aiAssistantService'
import { formatCurrency } from '@/utils/formatters'
import { SmartImage } from '@/components/common/CommonComponents'

export function AiAssistantDrawer() {
  const dispatch = useDispatch()
  const open = useSelector((state) => state.ui.aiAssistantOpen)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hi! I am the Bazaara Shopping Assistant preview (mock responses). Tell me what you are looking for or your budget in ₹ and I will match products from the catalog.',
      products: [],
    },
  ])
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const sendPrompt = async (text) => {
    const trimmed = text.trim()
    if (!trimmed || typing) return
    setInput('')
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', content: trimmed, products: [] },
    ])
    setTyping(true)
    try {
      const response = await aiAssistantService.sendMessage(trimmed)
      setMessages((prev) => [...prev, response])
    } finally {
      setTyping(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-label="AI Shopping Assistant">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => dispatch(setAiAssistantOpen(false))}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-primary-800)] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <Sparkles className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold">AI Shopping Assistant</h2>
                  <p className="text-[11px] text-indigo-200">Mock Preview • LLM Ready Interface</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dispatch(setAiAssistantOpen(false))}
                aria-label="Close assistant"
                className="rounded-lg p-1.5 text-indigo-100 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[var(--color-primary)] text-white rounded-br-sm'
                        : 'bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] rounded-bl-sm'
                    }`}
                  >
                    {msg.role === 'assistant' && (
                      <span className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-[var(--color-primary)]">
                        <Bot className="h-3.5 w-3.5" /> Assistant
                      </span>
                    )}
                    <p>{msg.content}</p>
                    {msg.products?.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {msg.products.map((p) => (
                          <div
                            key={p._id}
                            className="flex items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2"
                          >
                            <SmartImage
                              src={p.images?.[0]}
                              alt={p.name}
                              className="h-12 w-12 shrink-0 rounded-lg object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/products/${p._id}`}
                                onClick={() => dispatch(setAiAssistantOpen(false))}
                                className="line-clamp-1 text-xs font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
                              >
                                {p.name}
                              </Link>
                              <p className="text-xs font-bold text-[var(--color-accent)]">
                                {formatCurrency(p.discountedPrice || p.price)}
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label="Add to cart"
                              onClick={() => {
                                dispatch(addToCart({ product: p, quantity: 1 }))
                                toast.success('Added to cart')
                              }}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
                            >
                              <ShoppingCart className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="rounded-2xl bg-[var(--color-bg-subtle)] px-4 py-3 text-xs text-[var(--color-text-muted)]">
                    Searching catalog...
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-[var(--color-border)] p-3.5">
              <div className="mb-2.5 flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendPrompt(prompt)}
                    className="shrink-0 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  sendPrompt(input)
                }}
                className="flex items-center gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask for products, brands or budget..."
                  className="h-10 flex-1 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm focus:border-[var(--color-primary-500)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  aria-label="Send message"
                  className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
