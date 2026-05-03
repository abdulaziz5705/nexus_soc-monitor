import clsx from 'clsx'

// ── Button ────────────────────────────────────────────────────────────────────
export function Button({ children, variant = 'primary', className, loading, ...props }) {
  const base = 'inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]'
  const variants = {
    primary: 'bg-indigo-500 text-white hover:bg-indigo-600',
    ghost:   'bg-white/[0.05] text-slate-300 hover:bg-white/[0.09] border border-white/[0.07]',
    danger:  'bg-red-900/40 text-red-400 hover:bg-red-900/60 border border-red-900/30',
  }
  return (
    <button className={clsx(base, variants[variant], className)} disabled={loading || props.disabled} {...props}>
      {loading ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : null}
      {children}
    </button>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, className, ...props }) {
  return (
    <div className={clsx('bg-[#111827] border border-white/[0.07] rounded-lg', className)} {...props}>
      {children}
    </div>
  )
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, error, className, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</label>}
      <input
        className={clsx(
          'w-full px-3 py-2.5 text-sm bg-[#1a2333] border rounded text-slate-200 placeholder-slate-600',
          'focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-colors',
          error ? 'border-red-500/60' : 'border-white/[0.1]',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

// ── Textarea ──────────────────────────────────────────────────────────────────
export function Textarea({ label, error, className, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</label>}
      <textarea
        className={clsx(
          'w-full px-3 py-2.5 text-sm bg-[#1a2333] border rounded text-slate-200 placeholder-slate-600 resize-none',
          'focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-colors',
          error ? 'border-red-500/60' : 'border-white/[0.1]',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
export function Skeleton({ className }) {
  return <div className={clsx('bg-[#1a2333] rounded animate-pulse', className)} />
}

// ── StatCard ──────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, subColor = 'text-slate-500', icon: Icon }) {
  return (
    <div className="bg-[#0f1623] border border-white/[0.07] rounded-lg p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1.5">{label}</p>
          <p className="text-2xl font-semibold tracking-tight text-white">{value}</p>
          {sub && <p className={clsx('text-xs mt-1', subColor)}>{sub}</p>}
        </div>
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center text-slate-500">
            <Icon size={15} />
          </div>
        )}
      </div>
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center text-slate-600 mb-4">
          <Icon size={22} />
        </div>
      )}
      <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
      {description && <p className="text-sm text-slate-600 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ── Alert ─────────────────────────────────────────────────────────────────────
export function Alert({ type = 'info', children }) {
  const styles = {
    info:    'bg-indigo-950/40 border-indigo-900/40 text-indigo-300',
    success: 'bg-green-950/40 border-green-900/40 text-green-300',
    error:   'bg-red-950/40 border-red-900/40 text-red-300',
    warning: 'bg-amber-950/40 border-amber-900/40 text-amber-300',
  }
  return (
    <div className={clsx('border rounded px-4 py-3 text-sm', styles[type])}>
      {children}
    </div>
  )
}
