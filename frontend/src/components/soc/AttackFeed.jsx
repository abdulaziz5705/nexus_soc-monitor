import { useMemo } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ShieldBan, ShieldCheck, Loader2 } from 'lucide-react'
import { securityService } from '@/services/security'

function SeverityBadge({ severity }) {
  const s = (severity || '').toLowerCase()

  const styles =
    s === 'critical'
      ? 'bg-red-950/60 text-red-400'
      : s === 'high'
      ? 'bg-orange-950/60 text-orange-400'
      : s === 'medium'
      ? 'bg-amber-950/60 text-amber-400'
      : 'bg-emerald-950/60 text-emerald-400'

  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${styles}`}>
      {severity || 'low'}
    </span>
  )
}

export default function AttackFeed({ attacks = [], blockedIps = [] }) {
  const queryClient = useQueryClient()

  const blockedSet = useMemo(() => {
    const ips = blockedIps
      .map((item) => item.ip_address || item.ip)
      .filter(Boolean)
    return new Set(ips)
  }, [blockedIps])

  const blockMutation = useMutation({
    mutationFn: ({ ip, reason, severity }) =>
      securityService.blockIp(ip, reason, severity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['soc-blocked'] })
      queryClient.invalidateQueries({ queryKey: ['soc-stats'] })
    },
  })

  const unblockMutation = useMutation({
    mutationFn: (ip) => securityService.unblockIp(ip),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['soc-blocked'] })
      queryClient.invalidateQueries({ queryKey: ['soc-stats'] })
    },
  })

  const handleToggleBlock = (attack) => {
    const ip = attack.ip || attack.ip_address
    if (!ip) return

    if (blockedSet.has(ip)) {
      unblockMutation.mutate(ip)
    } else {
      blockMutation.mutate({
        ip,
        reason: `Blocked from SOC dashboard (${attack.attack_type || 'Suspicious activity'})`,
        severity: attack.severity || 'high',
      })
    }
  }

  const isLoading = blockMutation.isPending || unblockMutation.isPending

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]">
      <div className="border-b border-white/[0.06] px-5 py-4">
        <h2 className="text-sm font-semibold text-white">Live Attack Feed</h2>
        <p className="mt-1 text-xs text-slate-500">
          Latest suspicious events with source metadata and analyst actions.
        </p>
      </div>

      <div className="max-h-[520px] divide-y divide-white/[0.05] overflow-y-auto">
        {attacks.length === 0 ? (
          <div className="px-5 py-10 text-sm text-slate-500">
            No attack events available.
          </div>
        ) : (
          attacks.map((attack, index) => {
            const ip = attack.ip || attack.ip_address || 'N/A'
            const isBlocked = blockedSet.has(ip)
            const rowLoading =
              isLoading &&
              (blockMutation.variables?.ip === ip || unblockMutation.variables === ip)

            return (
              <div key={`${ip}-${index}`} className="px-5 py-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-white">
                    {attack.attack_type || 'Unknown attack'}
                  </p>
                  <SeverityBadge severity={attack.severity} />
                </div>

                <div className="space-y-1 text-xs text-slate-400">
                  <p>
                    <span className="text-slate-500">IP:</span>{' '}
                    <span className="font-mono text-slate-300">{ip}</span>
                  </p>
                  <p>
                    <span className="text-slate-500">Country:</span>{' '}
                    {attack.country || 'Unknown'}
                  </p>
                  <p>
                    <span className="text-slate-500">Time:</span>{' '}
                    {attack.timestamp || 'Unknown'}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleBlock(attack)}
                    disabled={ip === 'N/A' || rowLoading}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      isBlocked
                        ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                        : 'border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20'
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    {rowLoading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : isBlocked ? (
                      <ShieldCheck size={14} />
                    ) : (
                      <ShieldBan size={14} />
                    )}
                    {isBlocked ? 'Unblock' : 'Block'}
                  </button>

                  <span
                    className={`text-[11px] ${
                      isBlocked ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    {isBlocked ? 'Currently blocked' : 'Not blocked'}
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}