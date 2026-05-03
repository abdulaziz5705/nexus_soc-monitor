import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Shield, ShoppingCart, User, LogOut, Menu, X, ActivitySquare } from 'lucide-react'
import clsx from 'clsx'
import { useAuthStore } from '@/store/authStore'
import { useSocAuthStore } from '@/store/socAuthStore'
import { useCartStore } from '@/store/cartStore'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const { pathname } = location
  const { token, user, clearAuth } = useAuthStore()
  const { socToken, socUser, clearSocAuth } = useSocAuthStore()
  const cartCount = useCartStore((s) => s.items.reduce((sum, item) => sum + item.quantity, 0))

  const isSocArea = pathname.startsWith('/soc')

  const demoLinks = [
    { to: '/products', label: 'Products' },
    { to: '/orders', label: 'My Orders', auth: true },
  ]

  const socLinks = [
    { to: '/soc-monitor', label: 'SOC Monitor' },
  ]

  const handleDemoLogout = () => {
    clearAuth()
    navigate('/login')
  }

  const handleSocLogout = () => {
    clearSocAuth()
    navigate('/soc-login')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#080d14]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link to={isSocArea ? '/soc-monitor' : '/'} className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500">
            <Shield size={15} className="text-white" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-white">
            {isSocArea ? (
              <>Nexus<span className="text-emerald-400">SOC</span></>
            ) : (
              <>Nexus<span className="text-indigo-400">Commerce</span></>
            )}
          </span>
        </Link>

        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {(isSocArea ? socLinks : demoLinks)
            .filter((link) => !link.auth || token)
            .map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={clsx(
                  'rounded px-3 py-1.5 text-sm transition-colors',
                  pathname.startsWith(link.to)
                    ? 'bg-white/[0.08] text-white'
                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
                )}
              >
                {link.label}
              </Link>
            ))}
        </nav>

        <div className="flex items-center gap-2">
          {!isSocArea && (
            <Link
              to="/cart"
              className="relative rounded p-2 text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-bold text-white">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>
          )}

          {isSocArea ? (
            socToken ? (
              <div className="hidden items-center gap-2 md:flex">
                <div className="flex items-center gap-2 rounded px-3 py-1.5 text-sm text-slate-300">
                  <ActivitySquare size={15} className="text-emerald-400" />
                  <span>{socUser?.username || socUser?.email || 'Analyst'}</span>
                </div>
                <button
                  onClick={handleSocLogout}
                  className="rounded p-2 text-slate-500 transition-colors hover:bg-white/[0.05] hover:text-red-400"
                  title="Sign out from SOC"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex">
                <Link to="/soc-login" className="btn-primary px-3 py-1.5 text-sm">
                  SOC Sign in
                </Link>
              </div>
            )
          ) : token ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded px-3 py-1.5 text-sm text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                <User size={15} />
                <span>{user?.username || 'Profile'}</span>
              </Link>
              <button
                onClick={handleDemoLogout}
                className="rounded p-2 text-slate-500 transition-colors hover:bg-white/[0.05] hover:text-red-400"
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className="btn-ghost px-3 py-1.5 text-sm">Sign in</Link>
              <Link to="/register" className="btn-primary px-3 py-1.5 text-sm">Get started</Link>

            </div>
          )}

          <button
            className="rounded p-2 text-slate-400 hover:text-white md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-white/[0.06] bg-[#0f1623] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {(isSocArea ? socLinks : demoLinks)
              .filter((link) => !link.auth || token)
              .map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className="rounded px-3 py-2 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  {link.label}
                </Link>
              ))}

            {isSocArea ? (
              socToken ? (
                <button
                  onClick={() => {
                    handleSocLogout()
                    setMenuOpen(false)
                  }}
                  className="rounded px-3 py-2 text-left text-sm text-red-400 hover:bg-white/[0.06]"
                >
                  Sign out from SOC
                </button>
              ) : (
                <Link
                  to="/soc-login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded px-3 py-2 text-sm text-emerald-400 hover:bg-white/[0.06]"
                >
                  SOC Sign in
                </Link>
              )
            ) : token ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="rounded px-3 py-2 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  Profile
                </Link>
                <button
                  onClick={() => {
                    handleDemoLogout()
                    setMenuOpen(false)
                  }}
                  className="rounded px-3 py-2 text-left text-sm text-red-400 hover:bg-white/[0.06]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white">
                  Sign in
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="rounded px-3 py-2 text-sm text-indigo-400 hover:bg-white/[0.06]">
                  Get started
                </Link>

              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}