'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useSelector, useDispatch } from 'react-redux'
import {
  FiHome,
  FiFileText,
  FiClipboard,
  FiClock,
  FiAward,
  FiDatabase,
  FiLogOut,
  FiMenu,
  FiX,
} from 'react-icons/fi'
import { selectUser, selectIsAdmin, logoutUser } from '@/store/authSlice'
import type { AppDispatch } from '@/store'

const adminMenuItems = [
  { icon: FiHome, label: 'Dashboard', href: '/admin/dashboard' },
  { icon: FiFileText, label: 'Answer Scripts', href: '/admin/answer-scripts' },
  { icon: FiClipboard, label: 'Notice Board', href: '/admin/notices' },
  { icon: FiClock, label: 'Time Table', href: '/admin/timetable' },
  { icon: FiAward, label: 'CRT', href: '/admin/crt' },
  { icon: FiDatabase, label: 'Storage', href: '/admin/storage' },
]

const sectionTitles: Record<string, string> = {
  '/admin/dashboard': 'Dashboard',
  '/admin/answer-scripts': 'Answer Scripts',
  '/admin/notices': 'Notice Board',
  '/admin/timetable': 'Time Table',
  '/admin/crt': 'CRT',
  '/admin/storage': 'Storage',
}

interface AdminLayoutProps {
  children: React.ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const user = useSelector(selectUser)
  const isAdmin = useSelector(selectIsAdmin)

  useEffect(() => {
    if (!isAdmin) {
      router.push('/login')
    }
  }, [isAdmin, router])

  const handleLogout = () => {
    dispatch(logoutUser())
    router.push('/login')
  }

  const currentSection = sectionTitles[pathname] || 'Admin'

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="w-12 h-12 border-4 border-pink border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-[260px] bg-surface border-r border-border-color z-50 transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-border-color">
          <Link href="/admin/dashboard">
            <span className="text-2xl font-bold text-white neon-glow font-[family-name:var(--font-poppins)]">
              YARI
            </span>
            <span className="text-sm text-pink ml-2">Admin</span>
          </Link>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-border-color">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink to-pink-dim flex items-center justify-center text-white font-bold">
              A
            </div>
            <div>
              <p className="text-white font-medium">{user?.name || 'Admin'}</p>
              <p className="text-xs text-muted-foreground">Administrator</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4">
          {adminMenuItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className="block mb-1"
              >
                <motion.div
                  whileHover={{ x: 4 }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-pink/20 text-white font-semibold'
                      : 'text-muted-foreground hover:bg-elevated hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </motion.div>
              </Link>
            )
          })}

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full mt-4 flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-colors"
          >
            <FiLogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-[260px]">
        {/* Topbar */}
        <header className="h-16 bg-surface border-b border-border-color flex items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 text-muted-foreground hover:text-white transition-colors"
            >
              {sidebarOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
            <h1 className="text-lg font-semibold text-white font-[family-name:var(--font-poppins)]">
              {currentSection}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="badge">Welcome, Admin</span>
            <button
              onClick={handleLogout}
              className="hidden md:flex items-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors"
            >
              <FiLogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
