import clsx from 'clsx'

const variants = {
  critical: 'bg-red-950/60 text-red-400 border border-red-900/40',
  high:     'bg-amber-950/60 text-amber-400 border border-amber-900/40',
  medium:   'bg-indigo-950/60 text-indigo-400 border border-indigo-900/40',
  low:      'bg-sky-950/60 text-sky-400 border border-sky-900/40',
  safe:     'bg-green-950/60 text-green-400 border border-green-900/40',
  honeypot: 'bg-purple-950/60 text-purple-400 border border-purple-900/40',
  blocked:  'bg-red-950/80 text-red-300 border border-red-800/50',
}

export default function SeverityBadge({ severity }) {
  const cls = variants[severity?.toLowerCase()] || variants.low
  return (
    <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase', cls)}>
      {severity || 'unknown'}
    </span>
  )
}
