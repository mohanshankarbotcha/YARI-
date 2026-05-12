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

const categories = ['All', 'Aptitude', 'Reasoning', 'Technical', 'Interview Prep']

function CRTContent() {
  const dispatch = useDispatch<AppDispatch>()
  const files = useSelector(selectFiles)
  const loading = useSelector(selectFilesLoading)
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('All')

  useEffect(() => {
    dispatch(fetchFiles('crt'))
  }, [dispatch])

  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      const matchesSearch = file.name.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = activeTab === 'All' || file.category === activeTab
      return matchesSearch && matchesCategory
    })
  }, [files, search, activeTab])

  return (
    <div className="pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-pink transition-colors">
            Home
          </Link>
          <FiChevronRight className="w-4 h-4 text-pink" />
          <span className="text-white">CRT</span>
        </div>

        {/* Header */}
        <ScrollReveal>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 font-[family-name:var(--font-poppins)]">
            Campus Recruitment Training
          </h1>
          <div className="w-16 h-1 bg-pink rounded mb-4" />
          <p className="text-muted-foreground mb-8 max-w-2xl">
            Prepare for campus placements with our comprehensive collection of
            aptitude, reasoning, technical, and interview preparation materials.
          </p>
        </ScrollReveal>

        {/* Category Tabs */}
        <ScrollReveal delay={0.1}>
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === cat
                    ? 'text-white'
                    : 'text-muted-foreground hover:text-white'
                }`}
              >
                {cat}
                {activeTab === cat && (
                  <motion.div
                    layoutId="crtTabUnderline"
                    className="absolute inset-0 bg-pink/20 border border-pink rounded-lg -z-10"
                  />
                )}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* Search */}
        <ScrollReveal delay={0.15}>
          <div className="relative max-w-md mb-8">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search CRT materials..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-surface border border-border-color rounded-lg text-white placeholder:text-muted-foreground focus:outline-none focus:border-pink transition-colors"
            />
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
              <p className="text-muted-foreground">No CRT materials found.</p>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

export default function CRTPage() {
  return (
    <Providers>
      <PublicLayout>
        <CRTContent />
      </PublicLayout>
    </Providers>
  )
}
