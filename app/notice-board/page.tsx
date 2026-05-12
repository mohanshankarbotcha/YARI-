'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'
import { FiChevronRight } from 'react-icons/fi'
import { Providers } from '@/components/providers'
import { PublicLayout } from '@/components/layouts/public-layout'
import { ScrollReveal } from '@/components/scroll-reveal'
import { NoticeCard } from '@/components/notice-card'
import { fetchNotices, selectNotices, selectNoticesLoading } from '@/store/noticesSlice'
import type { AppDispatch } from '@/store'

function NoticeBoardContent() {
  const dispatch = useDispatch<AppDispatch>()
  const notices = useSelector(selectNotices)
  const loading = useSelector(selectNoticesLoading)

  useEffect(() => {
    dispatch(fetchNotices())
  }, [dispatch])

  return (
    <div className="pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-pink transition-colors">
            Home
          </Link>
          <FiChevronRight className="w-4 h-4 text-pink" />
          <span className="text-white">Notice Board</span>
        </div>

        {/* Header */}
        <ScrollReveal>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl md:text-4xl font-bold text-white font-[family-name:var(--font-poppins)]">
              Notice Board
            </h1>
            <span className="flex items-center gap-2 text-sm text-pink">
              <span className="live-dot" />
              Live
            </span>
          </div>
          <div className="w-16 h-1 bg-pink rounded mb-4" />
          <p className="text-muted-foreground mb-8">
            Stay updated with the latest announcements, exam schedules, and
            important updates from the administration.
          </p>
        </ScrollReveal>

        {/* Notices List */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-card p-6 rounded-xl">
                <div className="flex justify-between mb-3">
                  <div className="h-6 w-3/4 shimmer rounded" />
                  <div className="h-6 w-20 shimmer rounded" />
                </div>
                <div className="h-4 w-full shimmer rounded mb-2" />
                <div className="h-4 w-2/3 shimmer rounded" />
              </div>
            ))}
          </div>
        ) : notices.length > 0 ? (
          <div className="space-y-4">
            {notices.map((notice, i) => (
              <ScrollReveal key={notice._id} delay={i * 0.12}>
                <NoticeCard notice={notice} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-muted-foreground">No notices available.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function NoticeBoardPage() {
  return (
    <Providers>
      <PublicLayout>
        <NoticeBoardContent />
      </PublicLayout>
    </Providers>
  )
}
