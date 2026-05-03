// import { useMemo, useState } from 'react'
// import { useQuery } from '@tanstack/react-query'
// import { Link } from 'react-router-dom'
// import { Search, Filter, ShoppingCart, Package, Boxes } from 'lucide-react'
// import clsx from 'clsx'
//
// import { storeService } from '@/services/store'
// import { useCartStore } from '@/store/cartStore'
// import { Skeleton, EmptyState } from '@/components/ui'
//
// function ProductCard({ product }) {
//   const addItem = useCartStore((s) => s.addItem)
//   const [added, setAdded] = useState(false)
//
//   const handleAdd = (e) => {
//     e.preventDefault()
//     e.stopPropagation()
//
//     if (product.stock <= 0) return
//
//     addItem(product)
//     setAdded(true)
//     setTimeout(() => setAdded(false), 1200)
//   }
//
//   return (
//     <Link
//       to={`/products/${product.id}`}
//       className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.14]"
//     >
//       <div className="aspect-[4/3] overflow-hidden bg-[#1a2333]">
//         {product.image ? (
//           <img
//             src={product.image}
//             alt={product.name}
//             className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
//           />
//         ) : (
//           <div className="flex h-full w-full items-center justify-center text-slate-700">
//             <Package size={42} strokeWidth={1.25} />
//           </div>
//         )}
//       </div>
//
//       <div className="flex flex-col gap-2 p-4">
//         {product.category && (
//           <span className="text-[10px] font-medium uppercase tracking-widest text-indigo-400">
//             {product.category.name}
//           </span>
//         )}
//
//         <h3 className="line-clamp-2 text-sm font-semibold text-white transition-colors group-hover:text-indigo-300">
//           {product.name}
//         </h3>
//
//         <p className="line-clamp-2 min-h-[2.5rem] text-xs text-slate-500">
//           {product.description || 'No description available.'}
//         </p>
//
//         <div className="mt-2 flex items-center justify-between border-t border-white/[0.05] pt-3">
//           <div>
//             <p className="text-lg font-semibold text-white">
//               ${Number(product.price).toFixed(2)}
//             </p>
//             <p className="text-[11px] text-slate-500">
//               SKU: {product.sku || 'N/A'}
//             </p>
//           </div>
//
//           <div className="flex items-center gap-2">
//             <span
//               className={clsx(
//                 'rounded-full px-2 py-0.5 text-[10px] font-medium',
//                 product.stock > 0
//                   ? 'bg-green-950/60 text-green-400'
//                   : 'bg-red-950/60 text-red-400'
//               )}
//             >
//               {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
//             </span>
//
//             <button
//               onClick={handleAdd}
//               disabled={product.stock <= 0}
//               className={clsx(
//                 'flex h-8 w-8 items-center justify-center rounded-full transition-all',
//                 product.stock <= 0
//                   ? 'cursor-not-allowed bg-slate-800 text-slate-600'
//                   : added
//                   ? 'bg-green-500 text-white'
//                   : 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white'
//               )}
//               title="Add to cart"
//               type="button"
//             >
//               <ShoppingCart size={14} />
//             </button>
//           </div>
//         </div>
//       </div>
//     </Link>
//   )
// }
//
// function ProductSkeleton() {
//   return (
//     <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]">
//       <Skeleton className="aspect-[4/3]" />
//       <div className="flex flex-col gap-3 p-4">
//         <Skeleton className="h-3 w-24" />
//         <Skeleton className="h-4 w-full" />
//         <Skeleton className="h-3 w-3/4" />
//         <Skeleton className="mt-1 h-10 w-full" />
//       </div>
//     </div>
//   )
// }
//
// export default function ProductList() {
//   const [search, setSearch] = useState('')
//   const [searchInput, setSearchInput] = useState('')
//   const [category, setCategory] = useState('')
//
//   const { data: categoriesData } = useQuery({
//     queryKey: ['categories'],
//     queryFn: () => storeService.getCategories().then((r) => r.data),
//   })
//
//   const { data, isLoading, isError } = useQuery({
//     queryKey: ['products', search, category],
//     queryFn: () =>
//       storeService
//         .getProducts({
//           q: search || undefined,
//           category: category || undefined,
//         })
//         .then((r) => r.data),
//   })
//
//   const products = useMemo(() => data?.results || data || [], [data])
//   const categories = useMemo(
//     () => categoriesData?.results || categoriesData || [],
//     [categoriesData]
//   )
//
//   const handleSearch = (e) => {
//     e.preventDefault()
//     setSearch(searchInput.trim())
//   }
//
//   return (
//     <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
//       <div className="mb-8">
//         <div className="mb-2 flex items-center gap-2">
//           <Boxes size={18} className="text-indigo-400" />
//           <h1 className="text-2xl font-semibold text-white">Products</h1>
//         </div>
//         <p className="text-sm text-slate-500">
//           Browse the monitored demo catalog. Search traffic is inspected by the detection pipeline.
//         </p>
//       </div>
//
//       <div className="flex flex-col gap-8 lg:flex-row">
//         <aside className="shrink-0 lg:w-64">
//           <div className="sticky top-20 rounded-2xl border border-white/[0.06] bg-[#0f1623] p-4">
//             <p className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-500">
//               <Filter size={12} /> Categories
//             </p>
//
//             <div className="flex flex-col gap-1">
//               <button
//                 onClick={() => setCategory('')}
//                 className={clsx(
//                   'rounded px-3 py-2 text-left text-sm transition-colors',
//                   !category
//                     ? 'bg-white/[0.07] text-white'
//                     : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
//                 )}
//                 type="button"
//               >
//                 All products
//               </button>
//
//               {categories.map((c) => (
//                 <button
//                   key={c.id}
//                   onClick={() => setCategory(c.slug)}
//                   className={clsx(
//                     'rounded px-3 py-2 text-left text-sm transition-colors',
//                     category === c.slug
//                       ? 'bg-white/[0.07] text-white'
//                       : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
//                   )}
//                   type="button"
//                 >
//                   {c.name}
//                 </button>
//               ))}
//             </div>
//           </div>
//         </aside>
//
//         <div className="min-w-0 flex-1">
//           <form onSubmit={handleSearch} className="mb-6 flex gap-2">
//             <div className="relative flex-1">
//               <Search
//                 size={15}
//                 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
//               />
//               <input
//                 type="text"
//                 placeholder="Search products..."
//                 value={searchInput}
//                 onChange={(e) => setSearchInput(e.target.value)}
//                 className="input pl-9"
//               />
//             </div>
//
//             <button type="submit" className="btn-primary px-4">
//               Search
//             </button>
//           </form>
//
//           {search && (
//             <p className="mb-4 text-xs text-slate-500">
//               Showing results for{' '}
//               <span className="font-mono text-slate-300">"{search}"</span>
//             </p>
//           )}
//
//           {isLoading ? (
//             <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
//               {Array.from({ length: 6 }).map((_, i) => (
//                 <ProductSkeleton key={i} />
//               ))}
//             </div>
//           ) : isError ? (
//             <EmptyState
//               icon={Package}
//               title="Failed to load products"
//               description="Check backend connection or confirm seed data exists."
//             />
//           ) : products.length === 0 ? (
//             <EmptyState
//               icon={Package}
//               title="No products found"
//               description="Seed demo data or try another filter."
//             />
//           ) : (
//             <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
//               {products.map((product) => (
//                 <ProductCard key={product.id} product={product} />
//               ))}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Search, Filter, ShoppingCart, Package } from 'lucide-react'
import { storeService } from '@/services/store'
import { useCartStore } from '@/store/cartStore'
import { EmptyState } from '@/components/ui'
import clsx from 'clsx'

function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem)
  const [added, setAdded] = useState(false)
  const [imgError, setImgError] = useState(false)

  const handleAdd = (e) => {
    e.preventDefault()
    addItem(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col bg-[#111827] border border-white/[0.07] rounded-lg overflow-hidden hover:border-white/[0.13] transition-all duration-200"
    >
      <div className="aspect-[4/3] bg-[#1a2333] overflow-hidden flex items-center justify-center">
        {product.image_url && !imgError ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-700">
            <Package size={40} strokeWidth={1} />
            <span className="text-xs text-slate-700">No image</span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        {product.category && (
          <span className="text-[10px] font-medium text-indigo-400 uppercase tracking-widest">
            {product.category.name}
          </span>
        )}
        <h3 className="text-sm font-medium text-white leading-snug group-hover:text-indigo-300 transition-colors line-clamp-2">
          {product.name}
        </h3>
        <p className="text-xs text-slate-500 line-clamp-2 flex-1">{product.description}</p>

        <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/[0.05]">
          <span className="text-base font-semibold text-white">
            ${parseFloat(product.price).toFixed(2)}
          </span>
          <div className="flex items-center gap-2">
            <span className={clsx(
              'text-[10px] px-2 py-0.5 rounded-full font-medium',
              product.stock > 0
                ? 'bg-green-950/60 text-green-400'
                : 'bg-red-950/60 text-red-400'
            )}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
            <button
              onClick={handleAdd}
              className={clsx(
                'w-7 h-7 rounded-full flex items-center justify-center transition-all',
                added
                  ? 'bg-green-500 text-white'
                  : 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white'
              )}
              title="Add to cart"
            >
              <ShoppingCart size={13} />
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}

function ProductSkeleton() {
  return (
    <div className="bg-[#111827] border border-white/[0.07] rounded-lg overflow-hidden">
      <div className="aspect-[4/3] bg-[#1a2333] animate-pulse" />
      <div className="p-4 flex flex-col gap-3">
        <div className="h-3 w-20 bg-[#1a2333] rounded animate-pulse" />
        <div className="h-4 w-full bg-[#1a2333] rounded animate-pulse" />
        <div className="h-3 w-3/4 bg-[#1a2333] rounded animate-pulse" />
        <div className="h-8 w-full bg-[#1a2333] rounded animate-pulse mt-1" />
      </div>
    </div>
  )
}

export default function ProductList() {
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [category, setCategory] = useState('')

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => storeService.getCategories().then((r) => r.data),
  })

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', search, category],
    queryFn: () =>
      storeService.getProducts({ q: search, category: category || undefined }).then((r) => r.data),
  })

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(searchInput)
  }

  const products = data?.results || data || []
  const categories = categoriesData?.results || categoriesData || []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white mb-1">Products</h1>
        <p className="text-sm text-slate-500">Browse our catalog — search is a live attack surface</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-56 shrink-0">
          <div className="sticky top-20">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Filter size={12} /> Categories
            </p>
            <div className="flex flex-col gap-1">
              <button
                onClick={() => setCategory('')}
                className={clsx(
                  'text-left px-3 py-1.5 rounded text-sm transition-colors',
                  !category ? 'bg-white/[0.07] text-white' : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                )}
              >
                All products
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.slug)}
                  className={clsx(
                    'text-left px-3 py-1.5 rounded text-sm transition-colors',
                    category === c.slug ? 'bg-white/[0.07] text-white' : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                  )}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <form onSubmit={handleSearch} className="flex gap-2 mb-6">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search products… (try: 1' OR '1'='1)"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="input pl-9"
              />
            </div>
            <button type="submit" className="btn-primary px-4">Search</button>
          </form>

          {search && (
            <p className="text-xs text-slate-500 mb-4">
              Results for <span className="text-slate-300 font-mono">"{search}"</span>
              {' '} — query inspected for attack patterns
            </p>
          )}

          {isLoading ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />)}
            </div>
          ) : isError ? (
            <EmptyState icon={Package} title="Failed to load products" description="Check that backend is running on port 8000." />
          ) : products.length === 0 ? (
            <EmptyState icon={Package} title="No products found" description="Try a different search or category." />
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}