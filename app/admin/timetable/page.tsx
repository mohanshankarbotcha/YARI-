'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { FiSave, FiRotateCcw } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { Providers } from '@/components/providers'
import { AdminLayout } from '@/components/layouts/admin-layout'
import { ConfirmDialog } from '@/components/confirm-dialog'
import {
  fetchTimetable,
  saveTimetable,
  selectTimetable,
  selectTimetableLoading,
  selectTimetableDirty,
  updateCell,
  resetTimetable,
  resetDirty,
} from '@/store/timetableSlice'
import type { AppDispatch } from '@/store'

const headers = ['Day', 'Period 1', 'Period 2', 'Period 3', 'Period 4', 'Period 5', 'Period 6']

function AdminTimetableContent() {
  const dispatch = useDispatch<AppDispatch>()
  const timetable = useSelector(selectTimetable)
  const loading = useSelector(selectTimetableLoading)
  const dirty = useSelector(selectTimetableDirty)

  const [confirmReset, setConfirmReset] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    dispatch(fetchTimetable())
  }, [dispatch])

  useEffect(() => {
    if (dirty) {
      const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        e.preventDefault()
        e.returnValue = 'You have unsaved changes.'
        return 'You have unsaved changes.'
      }
      window.addEventListener('beforeunload', handleBeforeUnload)
      return () => window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [dirty])

  const handleCellChange = (rowIndex: number, colIndex: number, value: string) => {
    dispatch(updateCell({ row: rowIndex, col: colIndex, value }))
  }

  const handleSave = async () => {
    setSaving(true)
    const result = await dispatch(saveTimetable(timetable))
    if (saveTimetable.fulfilled.match(result)) {
      toast.success('Timetable saved successfully!')
    } else {
      toast.error('Failed to save timetable')
    }
    setSaving(false)
  }

  const handleReset = () => {
    dispatch(resetTimetable())
    toast.success('Timetable has been reset')
    setConfirmReset(false)
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white font-[family-name:var(--font-poppins)]">
            Edit Timetable
          </h2>
          {dirty && (
            <span className="px-2 py-1 text-xs bg-yellow-500/20 text-yellow-400 rounded">
              Unsaved changes
            </span>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirmReset(true)}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <FiRotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            onClick={handleSave}
            disabled={!dirty || saving}
            className="btn-primary flex items-center gap-2 text-sm disabled:opacity-50"
          >
            <FiSave className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Timetable'}
          </button>
        </div>
      </div>

      {/* Timetable */}
      {loading ? (
        <div className="glass-card p-6 rounded-xl">
          <div className="h-8 w-full shimmer rounded mb-4" />
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-14 w-full shimmer rounded mb-2" />
          ))}
        </div>
      ) : timetable.length > 0 ? (
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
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
                    className={`border-b border-border-color ${
                      rowIndex % 2 === 0 ? 'bg-surface' : 'bg-elevated'
                    }`}
                  >
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="px-2 py-2">
                        {cellIndex === 0 ? (
                          <span className="px-2 text-pink-light font-semibold">
                            {cell}
                          </span>
                        ) : (
                          <input
                            type="text"
                            value={cell}
                            onChange={(e) => handleCellChange(rowIndex, cellIndex, e.target.value)}
                            className="w-full px-3 py-2 bg-transparent border-b-2 border-transparent text-white text-center focus:outline-none focus:border-pink transition-colors"
                            placeholder="-"
                          />
                        )}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🕐</div>
          <p className="text-muted-foreground">No timetable data available.</p>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-elevated rounded-lg">
        <h3 className="text-sm font-semibold text-white mb-2">Instructions</h3>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>Click on any cell to edit the subject/activity</li>
          <li>Changes are highlighted until saved</li>
          <li>Use Reset to clear all entries (except days)</li>
          <li>Remember to save your changes before leaving</li>
        </ul>
      </div>

      <ConfirmDialog
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={handleReset}
        title="Reset Timetable"
        message="Are you sure you want to reset the timetable? All entries will be cleared."
        confirmText="Reset"
        variant="warning"
      />
    </div>
  )
}

export default function AdminTimetablePage() {
  return (
    <Providers>
      <AdminLayout>
        <AdminTimetableContent />
      </AdminLayout>
    </Providers>
  )
}
