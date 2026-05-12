'use client'

import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { useDropzone } from 'react-dropzone'
import { FiUpload, FiEdit2, FiTrash2, FiUploadCloud, FiX } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { Providers } from '@/components/providers'
import { AdminLayout } from '@/components/layouts/admin-layout'
import { Modal } from '@/components/modal'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { fetchFiles, uploadFile, updateFile, deleteFile, selectFiles, selectFilesLoading, selectUploadProgress } from '@/store/filesSlice'
import type { AppDispatch } from '@/store'
import type { FileItem } from '@/store/filesSlice'
import { formatDate } from '@/utils/formatters'

function AdminAnswerScriptsContent() {
  const dispatch = useDispatch<AppDispatch>()
  const files = useSelector(selectFiles)
  const loading = useSelector(selectFilesLoading)
  const uploadProgress = useSelector(selectUploadProgress)

  const [uploadModal, setUploadModal] = useState(false)
  const [editFile, setEditFile] = useState<FileItem | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [subject, setSubject] = useState('')
  const [uploading, setUploading] = useState(false)
  const [editName, setEditName] = useState('')
  const [editSubject, setEditSubject] = useState('')

  useEffect(() => {
    dispatch(fetchFiles('answer-scripts'))
  }, [dispatch])

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    maxFiles: 1,
  })

  const handleUpload = async () => {
    if (!selectedFile || !subject.trim()) {
      toast.error('Please select a file and enter a subject')
      return
    }

    setUploading(true)

    // Build real FormData — the file binary + metadata
    const formData = new FormData()
    formData.append('file', selectedFile)           // real File object
    formData.append('section', 'answer-scripts')    // section for backend routing
    formData.append('subject', subject.trim())      // subject metadata

    const result = await dispatch(uploadFile({ formData }))

    if (uploadFile.fulfilled.match(result)) {
      toast.success('File uploaded successfully!')
      // No need to re-fetch — the slice already added it to items via unshift()
    } else {
      toast.error((result.payload as string) || 'Upload failed')
    }

    setUploadModal(false)
    setSelectedFile(null)
    setSubject('')
    setUploading(false)
  }

  const handleDelete = async (id: string) => {
    await dispatch(deleteFile(id))
    toast.success('File deleted successfully!')
    setConfirmDelete(null)
  }

  const handleEdit = async (name: string, subject: string) => {
    if (!editFile) return
    const result = await dispatch(updateFile({ id: editFile._id, data: { name, subject } }))
    if (updateFile.fulfilled.match(result)) {
      toast.success('File updated successfully!')
    } else {
      toast.error('Failed to update file')
    }
    setEditFile(null)
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white font-[family-name:var(--font-poppins)]">
            Manage Answer Scripts
          </h2>
          <span className="badge">{files.length} files</span>
        </div>
        <button onClick={() => setUploadModal(true)} className="btn-primary flex items-center gap-2 text-sm">
          <FiUpload className="w-4 h-4" />
          Upload File
        </button>
      </div>

      {/* Files Table */}
      {loading ? (
        <div className="glass-card p-6 rounded-xl">
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 shimmer rounded" />
            ))}
          </div>
        </div>
      ) : files.length > 0 ? (
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-elevated border-b border-border-color">
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">#</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">File Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Subject</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Upload Date</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Size</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file, i) => (
                  <motion.tr
                    key={file._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-border-color hover:bg-pink/[0.05] transition-colors"
                  >
                    <td className="px-4 py-3 text-sm text-muted-foreground">{i + 1}</td>
                    <td className="px-4 py-3 text-sm text-white">{file.name}</td>
                    <td className="px-4 py-3">
                      <span className="badge">{file.subject}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(file.uploadedAt)}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{file.sizeLabel}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditFile(file)
                            setEditName(file.name)
                            setEditSubject(file.subject)
                          }}
                          className="p-2 text-muted-foreground hover:text-pink transition-colors"
                        >
                          <FiEdit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setConfirmDelete(file._id)}
                          className="p-2 text-muted-foreground hover:text-red-400 transition-colors"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📄</div>
          <p className="text-muted-foreground">No files uploaded yet.</p>
        </div>
      )}

      {/* Upload Modal */}
      <Modal isOpen={uploadModal} onClose={() => setUploadModal(false)} title="Upload New File">
        <div className="space-y-4">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              isDragActive ? 'border-pink bg-pink/10' : 'border-border-color hover:border-pink'
            }`}
          >
            <input {...getInputProps()} />
            <FiUploadCloud className="w-12 h-12 text-pink mx-auto mb-3" />
            {selectedFile ? (
              <div className="flex items-center justify-center gap-2">
                <span className="text-white">{selectedFile.name}</span>
                <button onClick={(e) => { e.stopPropagation(); setSelectedFile(null) }} className="text-muted-foreground hover:text-white">
                  <FiX className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <p className="text-muted-foreground">Drag & drop or click to browse</p>
            )}
            <p className="text-xs text-muted-foreground mt-2">PDF, DOC, DOCX, PNG, JPG</p>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-2">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Data Structures"
              className="w-full px-4 py-3 bg-surface border border-border-color rounded-lg text-white placeholder:text-muted-foreground focus:outline-none focus:border-pink transition-colors"
            />
          </div>

          {uploading && (
            <div className="h-2 bg-elevated rounded-full overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${uploadProgress || 50}%` }}
                className="h-full bg-gradient-to-r from-pink to-pink-light"
              />
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleUpload}
              disabled={!selectedFile || !subject.trim() || uploading}
              className="btn-primary flex-1 disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
            <button onClick={() => setUploadModal(false)} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editFile} onClose={() => setEditFile(null)} title="Edit File">
        {editFile && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-muted-foreground mb-2">File Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-4 py-3 bg-surface border border-border-color rounded-lg text-white focus:outline-none focus:border-pink transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-muted-foreground mb-2">Subject</label>
              <input
                type="text"
                value={editSubject}
                onChange={(e) => setEditSubject(e.target.value)}
                className="w-full px-4 py-3 bg-surface border border-border-color rounded-lg text-white focus:outline-none focus:border-pink transition-colors"
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleEdit(editName, editSubject)} className="btn-primary flex-1">
                Save Changes
              </button>
              <button onClick={() => setEditFile(null)} className="btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Delete File"
        message="Are you sure you want to delete this file? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  )
}

export default function AdminAnswerScriptsPage() {
  return (
    <Providers>
      <AdminLayout>
        <AdminAnswerScriptsContent />
      </AdminLayout>
    </Providers>
  )
}
