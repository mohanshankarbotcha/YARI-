'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { FiChevronRight, FiPrinter } from 'react-icons/fi'
import { Providers } from '@/components/providers'
import { PublicLayout } from '@/components/layouts/public-layout'
import { ScrollReveal } from '@/components/scroll-reveal'
import { fetchTimetable, selectTimetable, selectTimetableLoading } from '@/store/timetableSlice'
import type { AppDispatch } from '@/store'

const headers = ['Day', 'Period 1', 'Period 2', 'Period 3', 'Period 4', 'Period 5', 'Period 6']

function TimetableContent() {
  const dispatch = useDispatch<AppDispatch>()
  const timetable = useSelector(selectTimetable)
  const loading = useSelector(selectTimetableLoading)

  useEffect(() => {
    dispatch(fetchTimetable())
  }, [dispatch])

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-pink transition-colors">
            Home
          </Link>
          <FiChevronRight className="w-4 h-4 text-pink" />
          <span className="text-white">Time Table</span>
        </div>

        {/* Header */}
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 font-[family-name:var(--font-poppins)]">
                Time Table
              </h1>
              <div className="w-16 h-1 bg-pink rounded" />
            </div>
            <button
              onClick={handlePrint}
              className="btn-secondary flex items-center gap-2 text-sm px-4 py-2 w-fit"
            >
              <FiPrinter className="w-4 h-4" />
              Print / Download
            </button>
          </div>
        </ScrollReveal>

        {/* Timetable */}
        {loading ? (
          <div className="glass-card p-6 rounded-xl">
            <div className="h-8 w-full shimmer rounded mb-4" />
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-12 w-full shimmer rounded mb-2" />
            ))}
          </div>
        ) : timetable.length > 0 ? (
          <ScrollReveal delay={0.1}>
            <div className="overflow-x-auto glass-card rounded-xl">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr className="bg-gradient-to-r from-pink to-pink-dim">
                    {headers.map((header) => (
                      <th
                        key={header}
                        className="px-4 py-4 text-white font-semibold text-left font-[family-name:var(--font-poppins)]"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timetable.map((row, rowIndex) => (
                    <motion.tr
                      key={rowIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: rowIndex * 0.06 }}
                      className={`border-b border-border-color hover:bg-pink/[0.08] transition-colors ${
                        rowIndex % 2 === 0 ? 'bg-surface' : 'bg-elevated'
                      }`}
                    >
                      {row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className={`px-4 py-4 text-sm ${
                            cellIndex === 0
                              ? 'text-pink-light font-semibold'
                              : 'text-white'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ScrollReveal>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🕐</div>
            <p className="text-muted-foreground">Timetable not available yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function TimetablePage() {
  return (
    <Providers>
      <PublicLayout>
        <TimetableContent />
      </PublicLayout>
    </Providers>
  )
}
