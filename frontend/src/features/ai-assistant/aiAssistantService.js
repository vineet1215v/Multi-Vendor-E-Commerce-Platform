import { MOCK_DELAY } from '@/services/mock/mockEntities'
import { mockDb } from '@/services/mock/mockDb'
import { getEffectivePrice } from '@/utils/formatters'

/**
 * Isolated AI Shopping Assistant Service Interface (MOCK).
 * No live LLM or vector search is connected yet.
 * Replace sendMessage() with a real backend streaming endpoint when ready.
 */
export const SUGGESTED_PROMPTS = [
  'Best wireless headphones under ₹4,500',
  'Show me trending electronics deals',
  'Recommend a gift for home & kitchen',
  'Cotton kurta or linen shirt under ₹2,000',
]

export const aiAssistantService = {
  async sendMessage(prompt) {
    await MOCK_DELAY(650)
    const q = prompt.toLowerCase()
    const products = mockDb.getProducts().filter((p) => p.isActive !== false && p.status === 'active')

    let matched
    let reply

    if (q.includes('headphone') || q.includes('earbud') || q.includes('audio') || q.includes('electronic')) {
      matched = products.filter((p) => p.categorySlug === 'electronics' || p.categorySlug === 'watches')
      reply =
        'Here are top-rated electronics picks from our mock catalog based on value, ANC features, and customer ratings:'
    } else if (q.includes('home') || q.includes('kitchen') || q.includes('coffee') || q.includes('gift')) {
      matched = products.filter((p) => p.categorySlug === 'home-kitchen')
      reply =
        'These verified Home & Kitchen picks make great practical gifts (mock recommendation engine):'
    } else if (q.includes('kurta') || q.includes('shirt') || q.includes('fashion') || q.includes('wear')) {
      matched = products.filter((p) => p.categorySlug === 'fashion')
      reply = 'Here are breathable apparel picks matching your request:'
    } else if (q.includes('deal') || q.includes('offer') || q.includes('discount')) {
      matched = products.filter((p) => p.isDeal)
      reply = 'These items currently carry the strongest discounts in our catalog:'
    } else {
      matched = products.slice().sort((a, b) => (b.rating || 0) - (a.rating || 0))
      reply =
        'I matched your query against our top-rated products. (Note: This is a mock assistant preview — live semantic AI search will be connected in a future phase.)'
    }

    const priceMatch = q.match(/(\d[\d,]{2,5})/)
    if (priceMatch) {
      const cap = Number(priceMatch[1].replace(/,/g, ''))
      const withinBudget = matched.filter((p) => getEffectivePrice(p) <= cap)
      if (withinBudget.length > 0) matched = withinBudget
    }

    return {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content: reply,
      products: matched.slice(0, 3),
      createdAt: new Date().toISOString(),
      isMock: true,
    }
  },
}
