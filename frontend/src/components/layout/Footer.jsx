import { Shield } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.05] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <Shield size={13} className="text-indigo-500" />
          <span>Nexus Commerce — monitored demo platform</span>
        </div>
        <div className="flex items-center gap-5 text-xs text-slate-600">
          <Link to="/products" className="hover:text-slate-400 transition-colors">Products</Link>
          <Link to="/orders" className="hover:text-slate-400 transition-colors">Orders</Link>
          <span>© 2026 Nexus Commerce</span>
        </div>
      </div>
    </footer>
  )
}