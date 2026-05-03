import { useEffect, useState } from 'react'
import { ShieldOff } from 'lucide-react'

export default function Blocked() {
  const [ip, setIp] = useState('...')

  // Foydalanuvchining IP manzilini olish
  useEffect(() => {
    fetch('https://api.ipify.org?format=json')
      .then(r => r.json())
      .then(d => setIp(d.ip))
      .catch(() => setIp('Aniqlanmadi'))
  }, [])

  return (
    <div className="min-h-screen bg-[#080d14] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">

        {/* Icon */}
        <div className="w-20 h-20 rounded-full bg-red-950/40 border border-red-900/30 flex items-center justify-center mx-auto mb-6">
          <ShieldOff size={36} className="text-red-500" />
        </div>

        {/* Status */}
        <p className="text-xs font-mono text-red-500 uppercase tracking-widest mb-3">
          403 — Kirish Taqiqlangan
        </p>

        {/* Title */}
        <h1 className="text-2xl font-semibold text-white mb-3">
          Sizning kirishingiz bloklandi
        </h1>

        {/* IP Badge */}
        <div className="inline-flex items-center gap-2 bg-red-950/30 border border-red-900/40 rounded-lg px-4 py-2 mb-4">
          <span className="text-xs text-slate-400">Sizning IP manzilingiz:</span>
          <span className="text-sm font-mono text-red-400 font-semibold">{ip}</span>
        </div>

        {/* Description */}
        <p className="text-sm text-slate-400 leading-relaxed mb-6">
          Ushbu IP manzil shubhali faollik aniqlanganligi sababli
          xavfsizlik monitoringi tizimi tomonidan bloklandi.
          Bu hodisa qayd etildi va SOC platformasiga yuborildi.
        </p>

        {/* SOC notice */}
        <div className="bg-red-950/20 border border-red-900/30 rounded-lg px-4 py-3 mb-8">
          <p className="text-xs text-red-400 font-mono">
            Hodisa SOC platformasiga yuborildi · Blok perimetrda qo'llandi
          </p>
        </div>

        {/* Footer links */}
        <div className="flex flex-col gap-2 text-sm text-slate-600">
          <p>Agar bu xato deb hisoblasangiz, administrator bilan bog'laning.</p>
        </div>
      </div>
    </div>
  )
}