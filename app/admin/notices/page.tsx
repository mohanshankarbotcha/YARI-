'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { Providers } from '@/components/providers'
import { AdminLayout } from '@/components/layouts/admin-layout'
import { Modal } from '@/components/modal'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { fetchNotices, selectNotices, selectNoticesLoading, deleteNotice, createNotice, updateNotice } from '@/store/noticesSlice'
import type { AppDispatch } from '@/store'
import type { Notice } from '@/store/noticesSlice'
import { formatDate } from '@/utils/formatters'

function AdminNoticesContent() {
  const dispatch = useDispatch<AppDispatch>()
  const notices = useSelector(selectNotices)
  const loading = useSelector(selectNoticesLoading)

  const [addModal, setAddModal] = useState(false)
  const [editNotice, setEditNotice] = useState<Notice | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    dispatch(fetchNotices())
  }, [dispatch])

  const handleAdd = async () => {
    if (!title.trim() || !body.trim()) {
      toast.error('Please fill in all fields')
      return
    }

    setSaving(true)
    await dispatch(createNotice({ title, body }))
    toast.success('Notice posted successfully!')
    setAddModal(false)
    setTitle('')
    setBody('')
    setSaving(false)
  }

  const handleEdit = async () => {
    if (!editNotice) return
    setSaving(true)
    const result = await dispatch(updateNotice({ id: editNotice._id, data: { title, body } }))
    if (updateNotice.fulfilled.match(result)) {
      toast.success('Notice updated successfully!')
    } else {
      toast.error('Failed to update notice')
    }
    setEditNotice(null)
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    await dispatch(deleteNotice(id))
    toast.success('Notice deleted successfully!')
    setConfirmDelete(null)
  }

  const openEditModal = (notice: Notice) => {
    setEditNotice(notice)
    setTitle(notice.title)
    setBody(notice.body)
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white font-[family-name:var(--font-poppins)]">
            Manage Notices
          </h2>
          <span className="badge">{notices.length} notices</span>
        </div>
        <button onClick={() => setAddModal(true)} className="btn-primary flex items-center gap-2 text-sm">
          <FiPlus className="w-4 h-4" />
          Add Notice
        </button>
      </div>

      {/* Notices List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-6 rounded-xl">
              <div className="h-6 w-3/4 shimmer rounded mb-3" />
              <div className="h-4 w-full shimmer rounded mb-2" />
              <div className="h-4 w-2/3 shimmer rounded" />
            </div>
          ))}
        </div>
      ) : notices.length > 0 ? (
        <div className="space-y-4">
          {notices.map((notice, i) => (
            <motion.div
              key={notice._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-card p-6 rounded-xl border-l-4 border-l-pink relative group"
            >
              <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEditModal(notice)}
                  className="p-2 bg-elevated rounded-lg text-muted-foreground hover:text-pink transition-colors"
                >
                  <FiEdit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setConfirmDelete(notice._id)}
                  className="p-2 bg-elevated rounded-lg text-muted-foreground hover:text-red-400 transition-colors"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 mb-3">
                <h3 className="text-lg font-semibold text-white font-[family-name:var(--font-poppins)] pr-20">
                  {notice.title}
                </h3>
                <span className="badge whitespace-nowrap">{formatDate(notice.createdAt)}</span>
              </div>

              <p className="text-muted-foreground text-sm leading-relaxed">
                {notice.body}
              </p>

              {notice.attachment && (
                <p className="text-pink text-sm mt-3 flex items-center gap-2">
                  📎 {notice.attachmentName}
                </p>
              )}
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📋</div>
          <p className="text-muted-foreground">No notices posted yet.</p>
        </div>
      )}

      {/* Add Notice Modal */}
      <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="Add New Notice">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-muted-foreground mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Notice title..."
              maxLength={200}
              className="w-full px-4 py-3 bg-surface border border-border-color rounded-lg text-white placeholder:text-muted-foreground focus:outline-none focus:border-pink transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm text-muted-foreground mb-2">Body</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Notice content..."
              rows={5}
              className="w-full px-4 py-3 bg-surface border border-border-color rounded-lg text-white placeholder:text-muted-foreground focus:outline-none focus:border-pink transition-colors resize-y min-h-[120px]"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAdd}
              disabled={!title.trim() || !body.trim() || saving}
              className="btn-primary flex-1 disabled:opacity-50"
            >
              {saving ? 'Posting...' : 'Post Notice'}
            </button>
            <button onClick={() => setAddModal(false)} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Notice Modal */}
      <Modal isOpen={!!editNotice} onClose={() => setEditNotice(null)} title="Edit Notice">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-muted-foreground mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-surface border border-border-color rounded-lg text-white focus:outline-none focus:border-pink transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm text-muted-foreground mb-2">Body</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              className="w-full px-4 py-3 bg-surface border border-border-color rounded-lg text-white focus:outline-none focus:border-pink transition-colors resize-y min-h-[120px]"
            />
          </div>
          <div className="flex gap-3">
            <button onClick={handleEdit} disabled={saving} className="btn-primary flex-1 disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button onClick={() => setEditNotice(null)} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Delete Notice"
        message="Are you sure you want to delete this notice? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  )
}

export default function AdminNoticesPage() {
  return (
    <Providers>
      <AdminLayout>
        <AdminNoticesContent />
      </AdminLayout>
    </Providers>
  )
}
