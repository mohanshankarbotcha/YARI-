'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useSelector, useDispatch } from 'react-redux'
import { FiUser, FiLogOut } from 'react-icons/fi'
import { selectUser, selectIsLoggedIn, logoutUser } from '@/store/authSlice'
import type { AppDispatch } from '@/store'
import { getInitials } from '@/utils/formatters'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/answer-scripts', label: 'Answer Scripts' },
  { href: '/notice-board', label: 'Notice Board' },
  { href: '/timetable', label: 'Time Table' },
  { href: '/about', label: 'About' },
  { href: '/crt', label: 'CRT' },
]

interface NavbarProps {
  onMenuClick: () => void
  sidebarOpen: boolean
}

export function Navbar({ onMenuClick, sidebarOpen }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const pathname = usePathname()
  const dispatch = useDispatch<AppDispatch>()
  const user = useSelector(selectUser)
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const rafRef = useRef<number | null>(null)

  // Throttled scroll handler using requestAnimationFrame for better performance
  const handleScroll = useCallback(() => {
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(() => {
      setScrolled(window.scrollY > 20)
      rafRef.current = null
    })
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [handleScroll])

  const handleLogout = () => {
    dispatch(logoutUser())
    setDropdownOpen(false)
  }

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0d0d0d]/80 backdrop-blur-xl border-b border-pink/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <span className="text-2xl md:text-3xl font-bold text-white neon-glow font-[family-name:var(--font-poppins)]">
              YARI
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative text-sm font-medium transition-colors duration-200 ${
                  pathname === link.href
                    ? 'text-pink font-semibold'
                    : 'text-white/80 hover:text-pink'
                }`}
              >
                {link.label}
                {pathname === link.href && (
                  <motion.div
                    layoutId="navUnderline"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-pink"
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-white/10 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink to-pink-dim flex items-center justify-center text-white font-semibold text-sm">
                    {user?.name ? getInitials(user.name) : 'U'}
                  </div>
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-48 bg-surface border border-border-color rounded-lg shadow-xl overflow-hidden"
                    >
                      <Link
                        href="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-white hover:bg-elevated transition-colors"
                      >
                        <FiUser className="w-4 h-4" />
                        Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-3 text-white hover:bg-elevated transition-colors border-t border-border-color"
                      >
                        <FiLogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden md:inline-flex btn-primary text-sm px-5 py-2"
              >
                Login
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 text-white hover:text-pink transition-colors"
              aria-label="Toggle menu"
            >
              <div className="w-6 h-5 flex flex-col justify-between">
                <motion.span
                  animate={sidebarOpen ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }}
                  className="w-full h-0.5 bg-current origin-left"
                />
                <motion.span
                  animate={sidebarOpen ? { opacity: 0 } : { opacity: 1 }}
                  className="w-full h-0.5 bg-current"
                />
                <motion.span
                  animate={sidebarOpen ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
                  className="w-full h-0.5 bg-current origin-left"
                />
              </div>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
