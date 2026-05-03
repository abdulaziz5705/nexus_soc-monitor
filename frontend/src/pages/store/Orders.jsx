import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ReceiptText, PackageCheck, Clock3, CircleDollarSign } from 'lucide-react'

import { storeService } from '@/services/store'
import { EmptyState, Skeleton } from '@/components/ui'

function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase()

  const styles =
    normalized === 'paid' || normalized === 'completed'
      ? 'bg-green-950/60 text-green-400'
      : normalized === 'pending'
      ? 'bg-amber-950/60 text-amber-400'
      : normalized === 'cancelled'
      ? 'bg-red-950/60 text-red-400'
      : 'bg-slate-800 text-slate-300'

  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${styles}`}>
      {status || 'Unknown'}
    </span>
  )
}

export default function Orders() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['orders'],
    queryFn: () => storeService.getOrders().then((r) => r.data),
  })

  const orders = useMemo(() => data?.results || data || [], [data])

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <EmptyState
          icon={ReceiptText}
          title="Failed to load orders"
          description="Please verify the backend orders endpoint and authentication."
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2">
          <ReceiptText size={18} className="text-indigo-400" />
          <h1 className="text-2xl font-semibold text-white">My Orders</h1>
        </div>
        <p className="text-sm text-slate-500">
          Review your checkout history and current order states.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="No orders yet"
          description="Complete a checkout flow to see your orders here."
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const items = order.items || []
            const totalItems = items.reduce((sum, item) => sum + (item.quantity || 0), 0)

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-white/[0.07] bg-[#111827] p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-white">
                        Order #{order.id}
                      </h2>
                      <StatusBadge status={order.status} />
                    </div>

                    <div className="grid gap-2 text-sm text-slate-400 sm:grid-cols-3">
                      <div className="flex items-center gap-2">
                        <Clock3 size={14} className="text-slate-500" />
                        <span>
                          {order.created_at
                            ? new Date(order.created_at).toLocaleString()
                            : 'Unknown date'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <PackageCheck size={14} className="text-slate-500" />
                        <span>{totalItems} item(s)</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <CircleDollarSign size={14} className="text-slate-500" />
                        <span>${Number(order.total || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {items.length > 0 && (
                  <div className="mt-5 overflow-hidden rounded-xl border border-white/[0.06]">
                    <div className="hidden grid-cols-12 bg-[#0f1623] px-4 py-3 text-xs font-medium uppercase tracking-wider text-slate-500 md:grid">
                      <div className="col-span-6">Product</div>
                      <div className="col-span-2">Price</div>
                      <div className="col-span-2">Qty</div>
                      <div className="col-span-2">Subtotal</div>
                    </div>

                    <div className="divide-y divide-white/[0.05]">
                      {items.map((item, index) => (
                        <div
                          key={item.id || index}
                          className="grid gap-2 px-4 py-4 md:grid-cols-12 md:items-center"
                        >
                          <div className="md:col-span-6">
                            <p className="text-sm font-medium text-white">
                              {item.product_name || item.product?.name || 'Product'}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              SKU: {item.product?.sku || item.sku || 'N/A'}
                            </p>
                          </div>

                          <div className="text-sm text-slate-300 md:col-span-2">
                            ${Number(item.price || 0).toFixed(2)}
                          </div>

                          <div className="text-sm text-slate-300 md:col-span-2">
                            {item.quantity || 0}
                          </div>

                          <div className="text-sm font-medium text-white md:col-span-2">
                            ${Number((item.price || 0) * (item.quantity || 0)).toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}