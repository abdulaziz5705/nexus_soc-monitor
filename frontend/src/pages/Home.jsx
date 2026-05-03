import { Link } from 'react-router-dom'
import { Shield, Zap, BarChart2, Lock, ArrowRight, Activity } from 'lucide-react'

const features = [
  {
    icon: Shield,
    title: 'Real vaqtli tahdid aniqlash',
    desc: 'Har bir so‘rov SQL injection, XSS, path traversal va boshqa hujumlar uchun tekshiriladi.',
    color: 'text-indigo-400',
    bg: 'bg-indigo-950/40',
  },
  {
    icon: Activity,
    title: 'SOC integratsiyasi',
    desc: 'Xavfsizlik hodisalari SOC platformaga strukturali JSON formatda yuboriladi.',
    color: 'text-sky-400',
    bg: 'bg-sky-950/40',
  },
  {
    icon: Lock,
    title: 'IP bloklash tizimi',
    desc: 'Shubhali IP manzillar bloklanadi va keyingi so‘rovda kirish darhol rad etiladi.',
    color: 'text-red-400',
    bg: 'bg-red-950/40',
  },
  {
    icon: Zap,
    title: 'Honeypot tuzoqlari',
    desc: '/.env, /wp-login.php yoki /phpmyadmin ga murojaat qilish yuqori darajadagi alert beradi.',
    color: 'text-amber-400',
    bg: 'bg-amber-950/40',
  },
  {
    icon: BarChart2,
    title: 'Hujum statistikasi',
    desc: 'Real vaqt rejimida hujumlar soni, darajasi va turlari ko‘rsatiladi.',
    color: 'text-green-400',
    bg: 'bg-green-950/40',
  },
  {
    icon: Shield,
    title: 'Professional dizayn',
    desc: 'Real SaaS platforma kabi ko‘rinadi va demo uchun mukammal.',
    color: 'text-purple-400',
    bg: 'bg-purple-950/40',
  },
]

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">

      {/* Hero */}
      <section className="pt-20 pb-24 text-center relative">

        <div className="absolute inset-x-0 top-0 -z-10 h-96 bg-gradient-to-b from-indigo-950/30 to-transparent pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-900/40 text-indigo-400 text-xs font-medium mb-6">
          <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
          Nazorat qilinadigan demo muhit — barcha so‘rovlar log qilinadi
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white mb-5 leading-[1.1]">
          Korporativ xarid platformasi,
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-sky-400">
            uzluksiz monitoring
          </span>
        </h1>

        <p className="text-lg text-slate-400 max-w-xl mx-auto mb-8 leading-relaxed">
          Nexus Commerce — kiberxavfsizlik namoyishi uchun yaratilgan realistik B2B platforma.
          Har bir hujum aniqlanadi, tasniflanadi va real vaqt rejimida SOC platformaga uzatiladi.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link to="/products" className="btn-primary text-base px-5 py-2.5">
            Mahsulotlarni ko‘rish <ArrowRight size={16} />
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-14 grid grid-cols-3 max-w-sm mx-auto gap-4 border border-white/[0.06] rounded-xl p-4 bg-white/[0.02]">
          {[

          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-xl font-semibold text-white">{s.value}</p>
              <p className="text-[11px] text-slate-600 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <p className="text-center text-xs font-medium text-slate-500 uppercase tracking-widest mb-10">
          Xavfsizlik imkoniyatlari
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="p-5 rounded-lg border border-white/[0.06] bg-[#0f1623] hover:border-white/[0.10] transition-colors"
            >
              <div className={`w-9 h-9 rounded-lg ${f.bg} flex items-center justify-center mb-4`}>
                <f.icon size={17} className={f.color} />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1.5">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 text-center">
        <div className="rounded-2xl border border-indigo-900/30 bg-indigo-950/20 p-12">
          <h2 className="text-2xl font-semibold text-white mb-3">
            Demo’ni boshlashga tayyormisiz?
          </h2>

          <p className="text-slate-400 mb-6 text-sm">
            Ro‘yxatdan o‘ting, mahsulotlarni ko‘ring va hujum testlarini bajarib,
            SOC dashboardda real vaqt natijalarni kuzating.
          </p>

          <Link to="/register" className="btn-primary px-6 py-2.5">
            Demo akkaunt yaratish <ArrowRight size={15} />
          </Link>
        </div>
      </section>

    </div>
  )
}