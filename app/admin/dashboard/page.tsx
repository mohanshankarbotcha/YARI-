'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { FiFileText, FiClipboard, FiAward, FiDatabase, FiUpload, FiPlus, FiEdit } from 'react-icons/fi'
import { Providers } from '@/components/providers'
import { AdminLayout } from '@/components/layouts/admin-layout'
import { CountUp } from '@/components/count-up'
import { ScrollReveal } from '@/components/scroll-reveal'
import { fetchNotices, selectNotices } from '@/store/noticesSlice'
import type { AppDispatch } from '@/store'
import api from '@/lib/api'

interface Activity {
  id: string
  action: string
  section: string
  timestamp: string
  icon: string
}



function DashboardContent() {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const notices = useSelector(selectNotices)
  const [activities, setActivities] = useState<Activity[]>([])
  const [storageMB, setStorageMB] = useState(0)
  const [answerScriptsCount, setAnswerScriptsCount] = useState(0)
  const [crtCount, setCrtCount] = useState(0)

  useEffect(() => {
    dispatch(fetchNotices())

    // Fetch real stats from admin API
    api.get('/admin/stats').then((res) => {
      const d = res.data.data
      setAnswerScriptsCount(d.answerScriptsCount)
      setCrtCount(d.crtCount)
      setStorageMB(d.storageUsedMB)
    }).catch(() => {})

    // Fetch real activity from admin API
    api.get('/admin/activity').then((res) => {
      setActivities(res.data.data)
    }).catch(() => {})
  }, [dispatch])

  const stats = [
    {
      icon: FiFileText,
      label: 'Answer Scripts',
      value: answerScriptsCount,
      color: '#e91e8c',
    },
    {
      icon: FiClipboard,
      label: 'Total Notices',
      value: notices.length,
      color: '#3b82f6',
    },
    {
      icon: FiAward,
      label: 'CRT Files',
      value: crtCount,
      color: '#8b5cf6',
    },
    {
      icon: FiDatabase,
      label: 'Storage Used',
      value: storageMB,
      suffix: ' MB',
      color: '#10b981',
    },
  ]

  const quickActions = [
    {
      icon: FiUpload,
      label: 'Upload File',
      onClick: () => router.push('/admin/answer-scripts'),
    },
    {
      icon: FiPlus,
      label: 'Add Notice',
      onClick: () => router.push('/admin/notices'),
    },
    {
      icon: FiEdit,
      label: 'Edit Timetable',
      onClick: () => router.push('/admin/timetable'),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <ScrollReveal key={stat.label} delay={i * 0.1}>
              <motion.div
                whileHover={{ scale: 1.03 }}
                className="glass-card p-6 rounded-xl transition-shadow hover:shadow-[0_0_20px_rgba(233,30,140,0.3)]"
              >
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${stat.color}20` }}
                >
                  <Icon className="w-6 h-6" style={{ color: stat.color }} />
                </div>
                <div className="text-3xl font-bold text-pink mb-1 font-[family-name:var(--font-poppins)]">
                  <CountUp to={stat.value} />
                  {stat.suffix}
                </div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </motion.div>
            </ScrollReveal>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <ScrollReveal delay={0.2}>
            <div className="glass-card p-6 rounded-xl">
              <h2 className="text-lg font-semibold text-white mb-4 font-[family-name:var(--font-poppins)]">
                Recent Activity
              </h2>
              <div className="space-y-1">
                {activities.map((activity, i) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-elevated hover:border-l-2 hover:border-l-pink transition-all"
                  >
                    <span className="text-2xl">{activity.icon}</span>
                    <div className="flex-1">
                      <p className="text-white text-sm">{activity.action}</p>
                      <span className="badge text-xs">{activity.section}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {activity.timestamp}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Quick Actions */}
        <div>
          <ScrollReveal delay={0.3}>
            <div className="glass-card p-6 rounded-xl">
              <h2 className="text-lg font-semibold text-white mb-4 font-[family-name:var(--font-poppins)]">
                Quick Actions
              </h2>
              <div className="space-y-3">
                {quickActions.map((action) => {
                  const Icon = action.icon
                  return (
                    <button
                      key={action.label}
                      onClick={action.onClick}
                      className="w-full flex items-center gap-3 p-3 rounded-lg bg-elevated hover:bg-pink/20 transition-colors text-white"
                    >
                      <Icon className="w-5 h-5 text-pink" />
                      <span className="text-sm">{action.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  return (
    <Providers>
      <AdminLayout>
        <DashboardContent />
      </AdminLayout>
    </Providers>
  )
}
