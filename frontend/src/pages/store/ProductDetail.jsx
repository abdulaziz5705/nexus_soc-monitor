// import { useMemo, useState } from 'react'
// import { Link, useParams } from 'react-router-dom'
// import { useQuery } from '@tanstack/react-query'
// import { ArrowLeft, Package, ShoppingCart, ShieldCheck, Truck, Boxes } from 'lucide-react'
//
// import { storeService } from '@/services/store'
// import { useCartStore } from '@/store/cartStore'
// import { Skeleton, EmptyState } from '@/components/ui'
//
// export default function ProductDetail() {
//   const { id } = useParams()
//   const addItem = useCartStore((s) => s.addItem)
//   const [added, setAdded] = useState(false)
//
//   const { data, isLoading, isError } = useQuery({
//     queryKey: ['product', id],
//     queryFn: () => storeService.getProduct(id).then((r) => r.data),
//     enabled: !!id,
//   })
//
//   const product = useMemo(() => data?.results?.[0] || data || null, [data])
//
//   const handleAddToCart = () => {
//     if (!product || product.stock <= 0) return
//     addItem(product)
//     setAdded(true)
//     setTimeout(() => setAdded(false), 1400)
//   }
//
//   if (isLoading) {
//     return (
//       <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
//         <div className="grid gap-8 lg:grid-cols-2">
//           <Skeleton className="aspect-[4/3] rounded-2xl" />
//           <div className="space-y-4">
//             <Skeleton className="h-4 w-28" />
//             <Skeleton className="h-8 w-3/4" />
//             <Skeleton className="h-4 w-full" />
//             <Skeleton className="h-4 w-5/6" />
//             <Skeleton className="h-12 w-40" />
//             <Skeleton className="h-12 w-48" />
//           </div>
//         </div>
//       </div>
//     )
//   }
//
//   if (isError || !product) {
//     return (
//       <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
//         <EmptyState
//           icon={Package}
//           title="Product not found"
//           description="The requested item could not be loaded."
//         />
//       </div>
//     )
//   }
//
//   return (
//     <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
//       <Link
//         to="/products"
//         className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
//       >
//         <ArrowLeft size={15} />
//         Back to products
//       </Link>
//
//       <div className="grid gap-8 lg:grid-cols-2">
//         <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]">
//           <div className="aspect-[4/3] bg-[#1a2333]">
//             {product.image ? (
//               <img
//                 src={product.image}
//                 alt={product.name}
//                 className="h-full w-full object-cover"
//               />
//             ) : (
//               <div className="flex h-full w-full items-center justify-center text-slate-700">
//                 <Package size={60} strokeWidth={1.25} />
//               </div>
//             )}
//           </div>
//         </div>
//
//         <div className="flex flex-col">
//           {product.category && (
//             <span className="mb-3 text-[11px] font-medium uppercase tracking-[0.22em] text-indigo-400">
//               {product.category.name}
//             </span>
//           )}
//
//           <h1 className="text-3xl font-semibold tracking-tight text-white">
//             {product.name}
//           </h1>
//
//           <p className="mt-4 text-sm leading-6 text-slate-400">
//             {product.description || 'No description available for this product.'}
//           </p>
//
//           <div className="mt-6 flex items-center gap-4 border-y border-white/[0.06] py-5">
//             <div>
//               <p className="text-3xl font-semibold text-white">
//                 ${Number(product.price).toFixed(2)}
//               </p>
//               <p className="mt-1 text-xs text-slate-500">SKU: {product.sku || 'N/A'}</p>
//             </div>
//
//             <span
//               className={`rounded-full px-3 py-1 text-xs font-medium ${
//                 product.stock > 0
//                   ? 'bg-green-950/60 text-green-400'
//                   : 'bg-red-950/60 text-red-400'
//               }`}
//             >
//               {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
//             </span>
//           </div>
//
//           <div className="mt-6 flex flex-wrap gap-3">
//             <button
//               onClick={handleAddToCart}
//               disabled={product.stock <= 0}
//               className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition-colors ${
//                 product.stock <= 0
//                   ? 'cursor-not-allowed bg-slate-800 text-slate-500'
//                   : added
//                   ? 'bg-green-500 text-white'
//                   : 'bg-indigo-500 text-white hover:bg-indigo-400'
//               }`}
//             >
//               <ShoppingCart size={16} />
//               {added ? 'Added to cart' : 'Add to cart'}
//             </button>
//
//             <Link
//               to="/cart"
//               className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] px-5 py-3 text-sm font-medium text-slate-300 hover:bg-white/[0.04] hover:text-white"
//             >
//               <Boxes size={16} />
//               View cart
//             </Link>
//           </div>
//
//           <div className="mt-8 grid gap-3 sm:grid-cols-3">
//             <div className="rounded-2xl border border-white/[0.06] bg-[#0f1623] p-4">
//               <ShieldCheck size={18} className="mb-2 text-emerald-400" />
//               <h3 className="text-sm font-medium text-white">Security monitored</h3>
//               <p className="mt-1 text-xs text-slate-500">
//                 Store traffic and suspicious requests are logged by the SOC engine.
//               </p>
//             </div>
//
//             <div className="rounded-2xl border border-white/[0.06] bg-[#0f1623] p-4">
//               <Truck size={18} className="mb-2 text-indigo-400" />
//               <h3 className="text-sm font-medium text-white">Fast dispatch</h3>
//               <p className="mt-1 text-xs text-slate-500">
//                 Demo order flow simulates packing and shipping pipeline events.
//               </p>
//             </div>
//
//             <div className="rounded-2xl border border-white/[0.06] bg-[#0f1623] p-4">
//               <Package size={18} className="mb-2 text-amber-400" />
//               <h3 className="text-sm font-medium text-white">Structured inventory</h3>
//               <p className="mt-1 text-xs text-slate-500">
//                 Products include category, SKU, stock level, and activity tracking.
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ShoppingCart, Star, Package, AlertTriangle } from 'lucide-react'
import { storeService } from '@/services/store'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { Button, Alert, Textarea } from '@/components/ui'

function StarRating({ value, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange?.(n)}
          className={`transition-colors ${n <= value ? 'text-amber-400' : 'text-slate-700 hover:text-amber-400'}`}
        >
          <Star size={18} fill={n <= value ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const { token } = useAuthStore()
  const addItem = useCartStore((s) => s.addItem)
  const queryClient = useQueryClient()
  const [imgError, setImgError] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, body: '' })
  const [reviewMsg, setReviewMsg] = useState(null)

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => storeService.getProduct(id).then((r) => r.data),
  })

  const { data: reviewsData } = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => storeService.getReviews(id).then((r) => r.data),
    enabled: !!id,
  })

  const submitReview = useMutation({
    mutationFn: (data) => storeService.createReview({ ...data, product: id }),
    onSuccess: () => {
      setReviewMsg({ type: 'success', text: 'Review submitted. Content inspected by security layer.' })
      setReviewForm({ rating: 5, body: '' })
      queryClient.invalidateQueries(['reviews', id])
    },
    onError: (err) => {
      setReviewMsg({ type: 'error', text: err.response?.data?.body?.[0] || 'Failed to submit review.' })
    },
  })

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-2 gap-10">
        <div className="aspect-square bg-[#1a2333] rounded-xl animate-pulse" />
        <div className="flex flex-col gap-4">
          <div className="h-6 w-3/4 bg-[#1a2333] rounded animate-pulse" />
          <div className="h-5 w-1/3 bg-[#1a2333] rounded animate-pulse" />
          <div className="h-24 w-full bg-[#1a2333] rounded animate-pulse" />
          <div className="h-10 w-full bg-[#1a2333] rounded animate-pulse" />
        </div>
      </div>
    )
  }

  if (!product) return null
  const reviews = reviewsData?.results || reviewsData || []

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid md:grid-cols-2 gap-10 mb-12">

        {/* Image */}
        <div className="aspect-square rounded-xl overflow-hidden border border-white/[0.05] bg-[#1a2333] flex items-center justify-center">
          {product.image_url && !imgError ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex flex-col items-center gap-3 text-slate-700">
              <Package size={80} strokeWidth={0.8} />
              <span className="text-sm text-slate-600">No image</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          {product.category && (
            <span className="text-xs font-medium text-indigo-400 uppercase tracking-widest">
              {product.category.name}
            </span>
          )}
          <h1 className="text-2xl font-semibold text-white leading-tight">{product.name}</h1>
          <p className="text-3xl font-semibold text-white">${parseFloat(product.price).toFixed(2)}</p>
          <p className="text-sm text-slate-400 leading-relaxed">{product.description}</p>
          <div className="flex items-center gap-3 pt-2">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              product.stock > 0 ? 'bg-green-950/60 text-green-400' : 'bg-red-950/60 text-red-400'
            }`}>
              {product.stock > 0 ? `${product.stock} units available` : 'Out of stock'}
            </span>
            {product.sku && (
              <span className="text-xs text-slate-600 font-mono">SKU: {product.sku}</span>
            )}
          </div>
          <Button onClick={() => addItem(product)} className="mt-2 justify-center" disabled={product.stock === 0}>
            <ShoppingCart size={16} /> Add to cart
          </Button>
        </div>
      </div>

      {/* Reviews */}
      <div className="border-t border-white/[0.06] pt-10">
        <h2 className="text-lg font-semibold text-white mb-6">Reviews</h2>

        {token ? (
          <div className="bg-[#111827] border border-white/[0.07] rounded-lg p-5 mb-8">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle size={13} className="text-amber-400" />
              <p className="text-xs text-amber-400 font-medium">XSS demo surface — inspected by security layer</p>
            </div>
            <p className="text-xs text-slate-600 mb-4">Try: &lt;script&gt;alert('xss')&lt;/script&gt;</p>
            {reviewMsg && <div className="mb-4"><Alert type={reviewMsg.type}>{reviewMsg.text}</Alert></div>}
            <form onSubmit={(e) => { e.preventDefault(); submitReview.mutate(reviewForm) }} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-2">Rating</label>
                <StarRating value={reviewForm.rating} onChange={(r) => setReviewForm((f) => ({ ...f, rating: r }))} />
              </div>
              <Textarea
                label="Your review"
                placeholder="Write your review here…"
                value={reviewForm.body}
                onChange={(e) => setReviewForm((f) => ({ ...f, body: e.target.value }))}
                rows={4}
                required
              />
              <Button type="submit" loading={submitReview.isPending}>Submit review</Button>
            </form>
          </div>
        ) : (
          <p className="text-sm text-slate-500 mb-8">
            <a href="/login" className="text-indigo-400 hover:text-indigo-300">Sign in</a> to leave a review.
          </p>
        )}

        {reviews.length === 0 ? (
          <p className="text-sm text-slate-600">No reviews yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {reviews.map((r) => (
              <div key={r.id} className="bg-[#111827] border border-white/[0.06] rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-indigo-900/60 flex items-center justify-center text-indigo-300 text-xs font-semibold">
                      {r.username?.[0]?.toUpperCase() || '?'}
                    </div>
                    <span className="text-sm font-medium text-white">{r.username}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={12} className={i < r.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">{r.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}