'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { FiChevronRight, FiLogOut } from 'react-icons/fi'
import { Providers } from '@/components/providers'
import { PublicLayout } from '@/components/layouts/public-layout'
import { ScrollReveal } from '@/components/scroll-reveal'
import { selectUser, selectIsLoggedIn, logoutUser } from '@/store/authSlice'
import type { AppDispatch } from '@/store'
import { getInitials, formatDate } from '@/utils/formatters'

const quickAccess = [
  { href: '/answer-scripts', label: 'Answer Scripts', icon: '📄' },
  { href: '/notice-board', label: 'Notice Board', icon: '📋' },
  { href: '/timetable', label: 'Time Table', icon: '🕐' },
]

function ProfileContent() {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const user = useSelector(selectUser)
  const isLoggedIn = useSelector(selectIsLoggedIn)

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/login')
    }
  }, [isLoggedIn, router])

  const handleLogout = () => {
    dispatch(logoutUser())
    router.push('/login')
  }

  if (!user) {
    return (
      <div className="pt-24 pb-16 px-4 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-24 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-pink transition-colors">
            Home
          </Link>
          <FiChevronRight className="w-4 h-4 text-pink" />
          <span className="text-white">Profile</span>
        </div>

        {/* Profile Card */}
        <ScrollReveal>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 rounded-xl"
          >
            {/* Avatar & Name */}
            <div className="text-center mb-6">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-pink to-pink-dim flex items-center justify-center text-white text-2xl font-bold border-2 border-pink">
                {getInitials(user.name)}
              </div>
              <h2 className="text-xl font-bold text-white mb-1 font-[family-name:var(--font-poppins)]">
                {user.name}
              </h2>
              {user.studentId && (
                <p className="text-muted-foreground font-mono text-sm">
                  {user.studentId}
                </p>
              )}
              <span className="badge mt-2 inline-block">Student</span>
            </div>

            {/* Info Rows */}
            <div className="space-y-3 mb-6">
              {user.studentId && (
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-xl">📋</span>
                  <span className="text-muted-foreground">Student ID:</span>
                  <span className="text-white font-mono">{user.studentId}</span>
                </div>
              )}
              {user.createdAt && (
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-xl">📅</span>
                  <span className="text-muted-foreground">Member Since:</span>
                  <span className="text-white">{formatDate(user.createdAt)}</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm">
                <span className="text-xl">🔒</span>
                <span className="text-muted-foreground">Account Type:</span>
                <span className="text-white">Public</span>
              </div>
            </div>

            {/* Divider */}
            <div className="w-4/5 h-px bg-pink/30 mx-auto my-6" />

            {/* Quick Access */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-white mb-3">Quick Access</h3>
              <div className="grid grid-cols-3 gap-3">
                {quickAccess.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="glass-card p-3 rounded-lg text-center hover:bg-elevated transition-colors"
                  >
                    <div className="text-2xl mb-1">{item.icon}</div>
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="w-full btn-secondary flex items-center justify-center gap-2"
            >
              <FiLogOut className="w-4 h-4" />
              Logout
            </button>
          </motion.div>
        </ScrollReveal>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <Providers>
      <PublicLayout>
        <ProfileContent />
      </PublicLayout>
    </Providers>
  )
}
