'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiDownload, FiFile, FiLoader } from 'react-icons/fi'
import type { FileItem } from '@/store/filesSlice'
import { formatDate } from '@/utils/formatters'

interface FileCardProps {
  file: FileItem
}

export function FileCard({ file }: FileCardProps) {
  const [isDownloading, setIsDownloading] = useState(false)

  const handleDownload = async () => {
    setIsDownloading(true)
    try {
      // Trigger browser download by hitting the real backend redirect
      window.open(`${process.env.NEXT_PUBLIC_API_URL}/files/${file._id}/download`, '_blank')
    } catch (_) {
      // ignore
    }
    setIsDownloading(false)
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="glass-card p-5 rounded-xl transition-shadow hover:shadow-[0_0_20px_rgba(233,30,140,0.4)]"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="badge">{file.subject}</span>
        <FiFile className="w-5 h-5 text-pink" />
      </div>

      <h3 className="text-white font-medium mb-3 line-clamp-2 leading-snug">
        {file.name}
      </h3>

      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
        <span className="flex items-center gap-1">
          📅 {formatDate(file.uploadedAt)}
        </span>
        <span className="flex items-center gap-1">💾 {file.sizeLabel}</span>
      </div>

      <button
        onClick={handleDownload}
        disabled={isDownloading}
        className="btn-primary w-full text-sm py-2.5 flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isDownloading ? (
          <>
            <FiLoader className="w-4 h-4 animate-spin" />
            Downloading...
          </>
        ) : (
          <>
            <FiDownload className="w-4 h-4" />
            Download
          </>
        )}
      </button>
    </motion.div>
  )
}
