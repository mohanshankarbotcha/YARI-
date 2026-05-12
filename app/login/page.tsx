'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { FiUser, FiLock, FiEye, FiEyeOff, FiLoader } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { Providers } from '@/components/providers'
import { loginUser, selectAuthLoading, selectAuthError, selectIsLoggedIn, selectIsAdmin, clearError } from '@/store/authSlice'
import type { AppDispatch } from '@/store'

function LoginContent() {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const loading = useSelector(selectAuthLoading)
  const error = useSelector(selectAuthError)
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const isAdmin = useSelector(selectIsAdmin)

  const [activeTab, setActiveTab] = useState<'student' | 'admin'>('student')
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [shake, setShake] = useState(false)
  const [errors, setErrors] = useState<{ id?: string; password?: string }>({})

  useEffect(() => {
    if (isLoggedIn) {
      if (isAdmin) {
        router.push('/admin/dashboard')
      } else {
        router.push('/')
      }
    }
  }, [isLoggedIn, isAdmin, router])

  useEffect(() => {
    if (error) {
      setShake(true)
      toast.error(error)
      setTimeout(() => setShake(false), 500)
    }
  }, [error])

  const validate = () => {
    const newErrors: { id?: string; password?: string } = {}

    if (!id.trim()) {
      newErrors.id = 'ID is required'
    }

    if (!password) {
      newErrors.password = 'Password is required'
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(clearError())

    if (!validate()) {
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }

    await dispatch(loginUser({ id, password, role: activeTab }))
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Desktop Only */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-pink/20 to-pink-dim/20 relative overflow-hidden">
        {/* Blobs */}
        <div
          className="absolute top-[20%] left-[10%] w-[300px] h-[300px] rounded-full opacity-20 blur-[60px] float-animation"
          style={{
            background: 'linear-gradient(135deg, #e91e8c 0%, #ff6ec7 100%)',
            animationDuration: '8s',
          }}
        />
        <div
          className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] rounded-full opacity-15 blur-[80px] float-animation"
          style={{
            background: 'linear-gradient(135deg, #e91e8c 0%, #9c1259 100%)',
            animationDuration: '10s',
            animationDirection: 'reverse',
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full px-12">
          <Link href="/">
            <span className="text-5xl font-bold text-white neon-glow font-[family-name:var(--font-poppins)]">
              YARI
            </span>
          </Link>
          <p className="mt-4 text-xl text-white/80 text-center">
            Your Academic Resource Interface
          </p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-bg-primary">
        <motion.div
          animate={shake ? { x: [-8, 8, -8, 8, 0] } : {}}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <Link href="/">
              <span className="text-3xl font-bold text-white neon-glow font-[family-name:var(--font-poppins)]">
                YARI
              </span>
            </Link>
          </div>

          {/* Form Card */}
          <div className="glass-card p-8 rounded-xl">
            <h2 className="text-2xl font-bold text-white mb-6 text-center font-[family-name:var(--font-poppins)]">
              Sign In
            </h2>

            {/* Tabs */}
            <div className="flex mb-6 bg-elevated rounded-lg p-1">
              {(['student', 'admin'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab)
                    setErrors({})
                    dispatch(clearError())
                  }}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors relative ${
                    activeTab === tab ? 'text-white' : 'text-muted-foreground'
                  }`}
                >
                  {activeTab === tab && (
                    <motion.div
                      layoutId="loginTabUnderline"
                      className="absolute inset-0 bg-pink rounded-md -z-10"
                    />
                  )}
                  {tab === 'student' ? 'Student' : 'Admin'}
                </button>
              ))}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* ID Field */}
              <div>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder={activeTab === 'student' ? 'Student ID' : 'Admin ID'}
                    value={id}
                    onChange={(e) => {
                      setId(e.target.value)
                      setErrors((prev) => ({ ...prev, id: undefined }))
                    }}
                    className="w-full pl-11 pr-4 py-3 bg-surface border border-border-color rounded-lg text-white placeholder:text-muted-foreground focus:outline-none focus:border-pink transition-colors"
                  />
                </div>
                <AnimatePresence>
                  {errors.id && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-400 text-xs mt-1"
                    >
                      {errors.id}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Password Field */}
              <div>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setErrors((prev) => ({ ...prev, password: undefined }))
                    }}
                    className="w-full pl-11 pr-12 py-3 bg-surface border border-border-color rounded-lg text-white placeholder:text-muted-foreground focus:outline-none focus:border-pink transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                  >
                    {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                  </button>
                </div>
                <AnimatePresence>
                  {errors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-400 text-xs mt-1"
                    >
                      {errors.password}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <FiLoader className="w-5 h-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-elevated rounded-lg">
              <p className="text-xs text-muted-foreground text-center mb-2">
                Demo Credentials
              </p>
              <div className="text-xs text-center space-y-1">
                <p className="text-white">
                  <span className="text-muted-foreground">Admin:</span> admin / admin123
                </p>
                <p className="text-white">
                  <span className="text-muted-foreground">Student:</span> any ID / password (6+ chars)
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Providers>
      <LoginContent />
    </Providers>
  )
}
