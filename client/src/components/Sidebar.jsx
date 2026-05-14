import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  Users,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from 'lucide-react'
import logo from '../assets/logo.png'

const clientLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/submit-project', icon: PlusCircle, label: 'Submit Project' },
]

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/projects', icon: FolderKanban, label: 'All Projects' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/manage', icon: ShieldCheck, label: 'Admin Accounts' },
]

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const links = isAdmin() ? adminLinks : clientLinks

  const isActive = (to) => location.pathname === to

  return (
    <aside className="w-64 min-h-screen glass border-r border-white/5 flex flex-col py-6 px-3">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2.5 px-3 mb-8 group">
        <img 
          src={logo} 
          alt="Nexafian Tech Logo" 
          className="h-9 w-auto transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_12px_rgba(99,102,241,0.4)]"
        />
        <div>
          <p className="font-display font-bold text-sm gradient-text leading-tight">Nexafian Tech</p>
          <p className="text-xs text-slate-500 capitalize mt-0.5">{user?.role} Panel</p>
        </div>
      </Link>

      {/* Nav links */}
      <nav className="flex-1 space-y-0.5">
        {links.map((link, i) => {
          const Icon = link.icon
          const active = isActive(link.to)
          return (
            <motion.div
              key={link.to}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={link.to}
                className={`sidebar-item group ${active ? 'active' : ''}`}
              >
                <Icon
                  size={17}
                  className={`flex-shrink-0 transition-colors ${
                    active ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-400'
                  }`}
                />
                <span className="flex-1">{link.label}</span>
                {active && (
                  <ChevronRight size={13} className="text-indigo-400 opacity-60" />
                )}
              </Link>
            </motion.div>
          )
        })}
      </nav>

      {/* Divider */}
      <div className="divider my-4" />

      {/* User footer */}
      <div className="px-1">
        <div className="flex items-center gap-3 px-2 py-2 mb-2 rounded-xl hover:bg-white/3 transition-all">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-md">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-200 truncate leading-tight">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate('/') }}
          className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-slate-500 hover:text-red-400 hover:bg-red-500/8 rounded-xl transition-all font-medium"
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
