'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiHome,
  FiFileText,
  FiClipboard,
  FiClock,
  FiInfo,
  FiUser,
  FiAward,
} from 'react-icons/fi'

const menuItems = [
  { icon: FiHome, label: 'Home', href: '/' },
  { icon: FiFileText, label: 'Answer Scripts', href: '/answer-scripts' },
  { icon: FiClipboard, label: 'Notice Board', href: '/notice-board' },
  { icon: FiClock, label: 'Time Table', href: '/timetable' },
  { icon: FiInfo, label: 'About Us', href: '/about' },
  { icon: FiUser, label: 'Profile', href: '/profile' },
  { icon: FiAward, label: 'CRT', href: '/crt' },
]

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-40 lg:hidden"
          />

          {/* Sidebar */}
          <motion.aside
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-[260px] bg-surface border-r border-border-color z-50 lg:hidden"
          >
            <div className="p-6">
              {/* Logo */}
              <Link href="/" onClick={onClose}>
                <span className="text-2xl font-bold text-white neon-glow font-[family-name:var(--font-poppins)]">
                  YARI
                </span>
              </Link>
            </div>

            {/* Menu Items */}
            <nav className="px-4 mt-4">
              {menuItems.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className="block mb-1"
                  >
                    <motion.div
                      whileHover={{ x: 5 }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-pink/20 text-white font-semibold border-l-[3px] border-pink'
                          : 'text-white/70 hover:bg-elevated hover:text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </motion.div>
                  </Link>
                )
              })}
            </nav>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
