import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ShieldAlert,
  ShieldCheck,
  Globe,
  ActivitySquare,
  Blocks,
  AlertTriangle,
  Radar,
  Network,
  Loader2,
  ShieldBan,
  X,
} from 'lucide-react'

import api from '@/services/api'
import AttackGlobe from '@/components/soc/AttackGlobe'
import AttackFeed from '@/components/soc/AttackFeed'
import { securityService } from '@/services/security'
import { EmptyState, Skeleton } from '@/components/ui'

function StatCard({ title, value, icon: Icon, tone = 'indigo', helper }) {
  const map = {
    indigo: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/10',
    emerald: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10',
    amber: 'text-amber-400 border-amber-500/20 bg-amber-500/10',
    red: 'text-red-400 border-red-500/20 bg-red-500/10',
  }

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#111827] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
        </div>
        <div className={`rounded-2xl border p-3 ${map[tone]}`}>
          <Icon size={20} />
        </div>
      </div>
      <p className="text-xs text-slate-500">{helper}</p>
    </div>
  )
}

function SeverityBadge({ severity }) {
  const value = (severity || '').toLowerCase()
  const styles =
    value === 'critical'
      ? 'bg-red-950/60 text-red-400'
      : value === 'high'
      ? 'bg-orange-950/60 text-orange-400'
      : value === 'medium'
      ? 'bg-amber-950/60 text-amber-400'
      : 'bg-slate-800 text-slate-300'

  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${styles}`}>
      {severity || 'unknown'}
    </span>
  )
}

function Toast({ toast, onClose }) {
  if (!toast) return null

  const tone =
    toast.type === 'success'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
      : toast.type === 'error'
      ? 'border-red-500/30 bg-red-500/10 text-red-300'
      : 'border-sky-500/30 bg-sky-500/10 text-sky-300'

  return (
    <div className="fixed right-4 top-4 z-[100]">
      <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-2xl ${tone}`}>
        <div className="text-sm">{toast.message}</div>
        <button
          onClick={onClose}
          className="mt-0.5 text-current/80 hover:text-current"
          type="button"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  )
}

function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  confirmTone = 'danger',
  loading,
  onConfirm,
  onCancel,
}) {
  if (!open) return null

  const confirmClass =
    confirmTone === 'success'
      ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
      : 'border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20'

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#111827] p-6 shadow-2xl">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <p className="mt-2 text-sm text-slate-400">{description}</p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-white/[0.08] px-4 py-2 text-sm text-slate-300 hover:bg-white/[0.04] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 ${confirmClass}`}
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function SecurityActivity() {
  const queryClient = useQueryClient()

  const [toast, setToast] = useState(null)
  const [confirmState, setConfirmState] = useState({
    open: false,
    ip: '',
    action: 'block',
    event: null,
  })

  const showToast = (message, type = 'info') => {
    setToast({ message, type })
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current))
    }, 2600)
  }

  const statsQuery = useQuery({
    queryKey: ['soc-stats'],
    queryFn: () => api.get('/api/security/events/stats/').then((r) => r.data),
    refetchInterval: 10000,
  })

  const eventsQuery = useQuery({
    queryKey: ['soc-events'],
    queryFn: () =>
      api.get('/api/security/events/', { params: { limit: 20 } }).then((r) => r.data),
    refetchInterval: 10000,
  })

  const blockedQuery = useQuery({
    queryKey: ['soc-blocked'],
    queryFn: () => api.get('/api/security/blocked/').then((r) => r.data),
    refetchInterval: 15000,
  })

  const attackMapQuery = useQuery({
    queryKey: ['soc-attack-map'],
    queryFn: () => api.get('/api/security/attack-map/').then((r) => r.data),
    refetchInterval: 10000,
  })

  const blockMutation = useMutation({
    mutationFn: ({ ip, reason, severity }) =>
      securityService.blockIp(ip, reason, severity),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['soc-blocked'] })
      queryClient.invalidateQueries({ queryKey: ['soc-stats'] })
      showToast(`IP blocked: ${variables.ip}`, 'success')
      setConfirmState({ open: false, ip: '', action: 'block', event: null })
    },
    onError: (_, variables) => {
      showToast(`Failed to block IP: ${variables.ip}`, 'error')
    },
  })

  const unblockMutation = useMutation({
    mutationFn: (ip) => securityService.unblockIp(ip),
    onSuccess: (_, ip) => {
      queryClient.invalidateQueries({ queryKey: ['soc-blocked'] })
      queryClient.invalidateQueries({ queryKey: ['soc-stats'] })
      showToast(`IP unblocked: ${ip}`, 'success')
      setConfirmState({ open: false, ip: '', action: 'block', event: null })
    },
    onError: (_, ip) => {
      showToast(`Failed to unblock IP: ${ip}`, 'error')
    },
  })

  const stats = statsQuery.data || {}

  const events = useMemo(
    () => eventsQuery.data?.results || eventsQuery.data || [],
    [eventsQuery.data]
  )

  const blocked = useMemo(
    () => blockedQuery.data?.results || blockedQuery.data || [],
    [blockedQuery.data]
  )

  const attackMapData = useMemo(
    () => attackMapQuery.data?.results || attackMapQuery.data || [],
    [attackMapQuery.data]
  )

  const blockedSet = useMemo(() => {
    const ips = blocked.map((item) => item.ip_address || item.ip).filter(Boolean)
    return new Set(ips)
  }, [blocked])

  const severityMap = useMemo(() => {
    const items = stats.by_severity || []
    return items.reduce((acc, item) => {
      acc[item.severity] = item.count
      return acc
    }, {})
  }, [stats.by_severity])

  const askToggleBlock = (event) => {
    const ip = event.source_ip || event.ip_address
    if (!ip) return

    const isBlocked = blockedSet.has(ip)

    setConfirmState({
      open: true,
      ip,
      action: isBlocked ? 'unblock' : 'block',
      event,
    })
  }

  const confirmToggleBlock = () => {
    const { ip, action, event } = confirmState
    if (!ip) return

    if (action === 'unblock') {
      unblockMutation.mutate(ip)
    } else {
      blockMutation.mutate({
        ip,
        reason: `Blocked from events (${event?.attack_type || event?.event_type || 'Suspicious event'})`,
        severity: event?.severity || 'high',
      })
    }
  }

  const mutationLoading = blockMutation.isPending || unblockMutation.isPending

  if (statsQuery.isLoading && eventsQuery.isLoading && attackMapQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="mt-2 h-4 w-80" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>

        <div className="mt-8">
          <Skeleton className="h-[520px] rounded-2xl" />
        </div>
      </div>
    )
  }

  if (statsQuery.isError || eventsQuery.isError || attackMapQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <EmptyState
          icon={ShieldAlert}
          title="Failed to load SOC dashboard"
          description="Verify security API endpoints and SOC authentication."
        />
      </div>
    )
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.action === 'unblock' ? 'Unblock this IP?' : 'Block this IP?'}
        description={
          confirmState.action === 'unblock'
            ? `The IP ${confirmState.ip} will be removed from the active block list.`
            : `The IP ${confirmState.ip} will be blocked from the SOC dashboard.`
        }
        confirmLabel={confirmState.action === 'unblock' ? 'Unblock IP' : 'Block IP'}
        confirmTone={confirmState.action === 'unblock' ? 'success' : 'danger'}
        loading={mutationLoading}
        onConfirm={confirmToggleBlock}
        onCancel={() =>
          setConfirmState({ open: false, ip: '', action: 'block', event: null })
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Radar size={18} className="text-emerald-400" />
              <h1 className="text-2xl font-semibold text-white">SOC Monitor</h1>
            </div>
            <p className="text-sm text-slate-500">
              Real-time overview of attack telemetry, suspicious events, active blocks,
              and geographic attack mapping.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-xs text-emerald-300">
            Live refresh enabled every 10 seconds
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Events (24h)"
            value={stats.total_events_24h ?? 0}
            icon={ActivitySquare}
            tone="indigo"
            helper="All security events observed in the last 24 hours."
          />
          <StatCard
            title="Blocked IPs"
            value={stats.blocked_ips ?? blocked.length}
            icon={Blocks}
            tone="red"
            helper="Currently active IP blocks pushed by detection logic or analysts."
          />
          <StatCard
            title="Critical + High"
            value={(severityMap.critical || 0) + (severityMap.high || 0)}
            icon={AlertTriangle}
            tone="amber"
            helper="Highest priority events requiring analyst attention."
          />
          <StatCard
            title="Top Attack Types"
            value={(stats.top_attack_types || []).length}
            icon={Network}
            tone="emerald"
            helper="Distinct attack families seen in the monitored time window."
          />
        </div>

        <div className="mt-8">
          <AttackGlobe attacks={attackMapData} />
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-3">
          <div>
            <AttackFeed attacks={attackMapData} blockedIps={blocked} />
          </div>

          <div className="xl:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">Recent Security Events</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Latest telemetry generated by the demo application and monitoring pipeline.
                  </p>
                </div>
                <ShieldCheck size={16} className="text-emerald-400" />
              </div>

              <div className="divide-y divide-white/[0.05]">
                {events.length === 0 ? (
                  <div className="px-5 py-10 text-center text-sm text-slate-500">
                    No events available yet.
                  </div>
                ) : (
                  events.map((event, index) => {
                    const ip = event.source_ip || event.ip_address || 'N/A'
                    const isBlocked = blockedSet.has(ip)

                    return (
                      <div
                        key={event.id || index}
                        className={`grid gap-3 px-5 py-4 lg:grid-cols-12 lg:items-center transition-colors ${
                          isBlocked ? 'bg-red-950/15' : ''
                        }`}
                      >
                        <div className="lg:col-span-3">
                          <p className="text-sm font-medium text-white">
                            {event.attack_type || event.event_type || 'Unknown event'}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {event.occurred_at
                              ? new Date(event.occurred_at).toLocaleString()
                              : 'Unknown time'}
                          </p>
                        </div>

                        <div className="lg:col-span-2">
                          <SeverityBadge severity={event.severity} />
                        </div>

                        <div className="lg:col-span-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-mono text-xs text-slate-300">{ip}</p>

                            <button
                              type="button"
                              onClick={() => askToggleBlock(event)}
                              disabled={ip === 'N/A' || mutationLoading}
                              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-medium transition ${
                                isBlocked
                                  ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                                  : 'border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20'
                              } disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                              {mutationLoading && confirmState.ip === ip ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : isBlocked ? (
                                <ShieldCheck size={12} />
                              ) : (
                                <ShieldBan size={12} />
                              )}
                              {isBlocked ? 'Unblock' : 'Block'}
                            </button>

                            {isBlocked && (
                              <span className="text-[10px] text-red-300/90">blocked</span>
                            )}
                          </div>
                        </div>

                        <div className="lg:col-span-4">
                          <p className="text-sm text-slate-400">
                            {event.message || event.description || 'No description available.'}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-3">
          <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-white">Active Block List</h2>
                <p className="mt-1 text-xs text-slate-500">
                  IP addresses currently denied by the system.
                </p>
              </div>
              <Globe size={16} className="text-red-400" />
            </div>

            <div className="divide-y divide-white/[0.05]">
              {blocked.length === 0 ? (
                <div className="px-5 py-8 text-sm text-slate-500">
                  No active IP blocks.
                </div>
              ) : (
                blocked.slice(0, 10).map((item, index) => (
                  <div key={item.id || index} className="px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-mono text-sm text-white">
                        {item.ip_address || item.ip || 'Unknown IP'}
                      </p>
                      <SeverityBadge severity={item.severity} />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {item.reason || 'No reason provided'}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="xl:col-span-2 rounded-2xl border border-white/[0.07] bg-[#111827] p-5">
            <h2 className="text-sm font-semibold text-white">Attack Distribution</h2>
            <p className="mt-1 text-xs text-slate-500">
              Top patterns observed in the most recent aggregation window.
            </p>

            <div className="mt-5 space-y-3">
              {(stats.top_attack_types || []).length === 0 ? (
                <p className="text-sm text-slate-500">No attack statistics available yet.</p>
              ) : (
                (stats.top_attack_types || []).map((item, index) => {
                  const max = Math.max(
                    ...(stats.top_attack_types || []).map((x) => x.count),
                    1
                  )
                  const pct = Math.min(100, (item.count / max) * 100)

                  return (
                    <div key={index}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-slate-300">
                          {item.attack_type || item.event_type || 'Unknown'}
                        </span>
                        <span className="text-slate-500">{item.count}</span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-indigo-500 transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}