import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, ShoppingCart, ArrowRight } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { storeService } from '@/services/store'
import { Button, EmptyState, Alert } from '@/components/ui'

export default function Cart() {
  const { items, removeItem, updateQuantity, clearCart, total } = useCartStore()
  const { user } = useAuthStore()
  const [ordering, setOrdering] = useState(false)
  const [msg, setMsg] = useState(null)

  const handleOrder = async () => {
    setOrdering(true)
    setMsg(null)
    try {
      await storeService.createOrder({
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      })
      clearCart()
      setMsg({ type: 'success', text: 'Order placed successfully!' })
    } catch {
      setMsg({ type: 'error', text: 'Failed to place order. Please try again.' })
    } finally {
      setOrdering(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Add some products to get started."
          action={<Link to="/products" className="btn-primary">Browse products</Link>}
        />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-white mb-8">Your cart</h1>

      {msg && <div className="mb-6"><Alert type={msg.type}>{msg.text}</Alert></div>}

      <div className="flex flex-col gap-3 mb-8">
        {items.map((item) => (
          <div key={item.product.id} className="flex items-center gap-4 bg-[#111827] border border-white/[0.07] rounded-lg p-4">
            <div className="w-12 h-12 rounded-lg bg-[#1a2333] flex items-center justify-center text-slate-700 shrink-0">
              <ShoppingCart size={18} strokeWidth={1} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{item.product.name}</p>
              <p className="text-xs text-slate-500">${parseFloat(item.product.price).toFixed(2)} each</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => updateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                className="w-7 h-7 rounded bg-white/[0.05] text-slate-400 hover:bg-white/[0.09] flex items-center justify-center text-sm"
              >−</button>
              <span className="w-6 text-center text-sm text-white">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                className="w-7 h-7 rounded bg-white/[0.05] text-slate-400 hover:bg-white/[0.09] flex items-center justify-center text-sm"
              >+</button>
            </div>
            <p className="text-sm font-semibold text-white w-16 text-right shrink-0">
              ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
            </p>
            <button onClick={() => removeItem(item.product.id)} className="text-slate-600 hover:text-red-400 transition-colors ml-1">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      <div className="bg-[#111827] border border-white/[0.07] rounded-lg p-5">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/[0.06]">
          <span className="text-sm text-slate-400">Total</span>
          <span className="text-xl font-semibold text-white">${total().toFixed(2)}</span>
        </div>
        <Button onClick={handleOrder} loading={ordering} className="w-full justify-center">
          Place order <ArrowRight size={15} />
        </Button>
      </div>
    </div>
  )
}
