'use client'

import { motion } from 'framer-motion'
import { FiPaperclip, FiDownload } from 'react-icons/fi'
import type { Notice } from '@/store/noticesSlice'
import { formatDate } from '@/utils/formatters'

interface NoticeCardProps {
  notice: Notice
}

export function NoticeCard({ notice }: NoticeCardProps) {
  const handleDownload = () => {
    if (!notice.attachment) return
    // Attachment is stored as full URL or relative path on backend
    window.open(notice.attachment, '_blank')
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ x: 4 }}
      className="glass-card p-6 rounded-xl border-l-4 border-l-pink transition-all hover:shadow-[0_0_15px_rgba(233,30,140,0.2)]"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <h3 className="text-lg font-semibold text-white font-[family-name:var(--font-poppins)]">
          {notice.title}
        </h3>
        <span className="badge whitespace-nowrap">{formatDate(notice.createdAt)}</span>
      </div>

      <p className="text-muted-foreground text-sm leading-relaxed mb-4">
        {notice.body}
      </p>

      {notice.attachment && (
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 text-pink hover:text-pink-light transition-colors text-sm"
        >
          <FiPaperclip className="w-4 h-4" />
          <span>{notice.attachmentName || 'Download Attachment'}</span>
          <FiDownload className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  )
}
