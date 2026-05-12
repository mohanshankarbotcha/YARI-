'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { FiSearch, FiChevronRight } from 'react-icons/fi'
import { Providers } from '@/components/providers'
import { PublicLayout } from '@/components/layouts/public-layout'
import { ScrollReveal } from '@/components/scroll-reveal'
import { FileCard } from '@/components/file-card'
import { SkeletonCard } from '@/components/skeleton-card'
import { fetchFiles, selectFiles, selectFilesLoading } from '@/store/filesSlice'
import type { AppDispatch } from '@/store'

function AnswerScriptsContent() {
  const dispatch = useDispatch<AppDispatch>()
  const files = useSelector(selectFiles)
  const loading = useSelector(selectFilesLoading)
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('All')

  useEffect(() => {
    dispatch(fetchFiles('answer-scripts'))
  }, [dispatch])

  const subjects = useMemo(() => {
    const uniqueSubjects = [...new Set(files.map((f) => f.subject))]
    return ['All', ...uniqueSubjects]
  }, [files])

  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      const matchesSearch = file.name.toLowerCase().includes(search.toLowerCase())
      const matchesSubject = subject === 'All' || file.subject === subject
      return matchesSearch && matchesSubject
    })
  }, [files, search, subject])

  return (
    <div className="pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-pink transition-colors">
            Home
          </Link>
          <FiChevronRight className="w-4 h-4 text-pink" />
          <span className="text-white">Answer Scripts</span>
        </div>

        {/* Header */}
        <ScrollReveal>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 font-[family-name:var(--font-poppins)]">
            Answer Scripts
          </h1>
          <div className="w-16 h-1 bg-pink rounded mb-4" />
          <p className="text-muted-foreground mb-8 max-w-2xl">
            Access subject-wise answer scripts and exam solutions to help you
            prepare for your upcoming examinations.
          </p>
        </ScrollReveal>

        {/* Search & Filter */}
        <ScrollReveal delay={0.1}>
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search answer scripts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-surface border border-border-color rounded-lg text-white placeholder:text-muted-foreground focus:outline-none focus:border-pink transition-colors"
              />
            </div>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-4 py-3 bg-surface border border-border-color rounded-lg text-white focus:outline-none focus:border-pink transition-colors min-w-[180px]"
            >
              {subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </ScrollReveal>

        {/* Files Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonCard count={6} />
          </div>
        ) : filteredFiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFiles.map((file, i) => (
              <ScrollReveal key={file._id} delay={i * 0.08}>
                <FileCard file={file} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <div className="text-6xl mb-4">📭</div>
              <p className="text-muted-foreground">No answer scripts found.</p>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

export default function AnswerScriptsPage() {
  return (
    <Providers>
      <PublicLayout>
        <AnswerScriptsContent />
      </PublicLayout>
    </Providers>
  )
}
