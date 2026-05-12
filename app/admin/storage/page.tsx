'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiAlertTriangle } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { Providers } from '@/components/providers'
import { AdminLayout } from '@/components/layouts/admin-layout'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { ScrollReveal } from '@/components/scroll-reveal'
import api from '@/lib/api'

interface StorageBreakdown {
  section: string
  count: number
  bytes: number
  label: string
  color: string
}

const sectionColors: Record<string, string> = {
  'answer-scripts': '#e91e8c',
  crt: '#7c3aed',
  notices: '#2563eb',
  timetable: '#059669',
}

const defaultStorage = {
  totalUsedBytes: 0,
  limitBytes: 1073741824, // 1 GB
  breakdown: [] as StorageBreakdown[],
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function AdminStorageContent() {
  const [storage, setStorage] = useState(defaultStorage)
  const [loading, setLoading] = useState(true)
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => {
    api.get('/admin/storage').then((res) => {
      setStorage(res.data.data)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const usedMB = storage.totalUsedBytes / (1024 * 1024)
  const totalMB = storage.limitBytes / (1024 * 1024)
  const percentage = (storage.totalUsedBytes / storage.limitBytes) * 100

  const handleClearAll = async () => {
    try {
      await api.delete('/admin/clear-all')
      toast.success('All data has been cleared')
      // Refresh storage data
      api.get('/admin/storage').then((res) => setStorage(res.data.data))
    } catch (err) {
      toast.error('Failed to clear data')
    }
    setConfirmClear(false)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="glass-card p-6 rounded-xl">
          <div className="h-6 w-48 shimmer rounded mb-4" />
          <div className="h-4 shimmer rounded mb-4" />
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 shimmer rounded" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Main Storage Card */}
      <ScrollReveal>
        <div className="glass-card p-6 rounded-xl">
          <h2 className="text-lg font-semibold text-white mb-4 font-[family-name:var(--font-poppins)]">
            Storage Overview
          </h2>

          {/* Main Progress Bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">
                Used: {usedMB.toFixed(1)} MB / {totalMB.toFixed(0)} MB
              </span>
              <span className="text-sm text-white font-medium">{percentage.toFixed(1)}%</span>
            </div>
            <div className="h-3 bg-border-color rounded-full overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-pink to-pink-light rounded-full"
              />
            </div>
          </div>

          {/* Breakdown */}
          <div className="space-y-4">
            {storage.breakdown.map((item, i) => {
              const itemPercentage = (item.bytes / storage.limitBytes) * 100
              return (
                <motion.div
                  key={item.section}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-4"
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-white text-sm min-w-[120px]">{item.label}</span>
                  <span className="badge text-xs">{item.count} files</span>
                  <div className="flex-1 h-2 bg-border-color rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={{ width: `${Math.max(itemPercentage, 0.5)}%` }}
                      transition={{ duration: 1, delay: i * 0.1, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                  <span className="text-muted-foreground text-sm min-w-[80px] text-right">
                    {formatBytes(item.bytes)}
                  </span>
                </motion.div>
              )
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* Storage Tips */}
      <ScrollReveal delay={0.2}>
        <div className="glass-card p-6 rounded-xl">
          <h2 className="text-lg font-semibold text-white mb-4 font-[family-name:var(--font-poppins)]">
            Storage Tips
          </h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-pink">•</span>
              Compress large PDF files before uploading to save space
            </li>
            <li className="flex items-start gap-2">
              <span className="text-pink">•</span>
              Remove outdated files regularly to keep storage optimized
            </li>
            <li className="flex items-start gap-2">
              <span className="text-pink">•</span>
              Use descriptive file names for better organization
            </li>
            <li className="flex items-start gap-2">
              <span className="text-pink">•</span>
              Maximum file size limit: 10 MB per file
            </li>
          </ul>
        </div>
      </ScrollReveal>

      {/* Danger Zone */}
      <ScrollReveal delay={0.3}>
        <div className="border border-red-500/30 bg-red-500/5 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <FiAlertTriangle className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-semibold text-red-400 font-[family-name:var(--font-poppins)]">
              Danger Zone
            </h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            This action will permanently delete all uploaded files, notices, and timetable data.
            This cannot be undone.
          </p>
          <button
            onClick={() => setConfirmClear(true)}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Clear All Data
          </button>
        </div>
      </ScrollReveal>

      <ConfirmDialog
        isOpen={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={handleClearAll}
        title="Delete ALL Data Permanently?"
        message="This will remove all uploaded files, notices, and timetable data. This action cannot be undone and all data will be lost forever."
        confirmText="Delete Everything"
        variant="danger"
      />
    </div>
  )
}

export default function AdminStoragePage() {
  return (
    <Providers>
      <AdminLayout>
        <AdminStorageContent />
      </AdminLayout>
    </Providers>
  )
}
