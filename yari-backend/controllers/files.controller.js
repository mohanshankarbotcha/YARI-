import File from '../models/File.js';
import { success, fail } from '../utils/respond.js';
import { formatBytes } from '../utils/formatBytes.js';
import { logActivity } from '../utils/logActivity.js';
import path from 'path';
import fs from 'fs';

function getSectionLabel(section) {
  return { 'answer-scripts': 'Answer Scripts', 'crt': 'CRT' }[section] || section;
}

export async function getFiles(req, res, next) {
  try {
    const { section } = req.query;

    if (!section || !['answer-scripts', 'crt'].includes(section)) {
      return fail(res, 'Section must be answer-scripts or crt', 400);
    }

    const files = await File.find({ section }).sort({ uploadedAt: -1 });
    return success(res, files);
  } catch (err) {
    next(err);
  }
}

export async function upload(req, res, next) {
  try {
    if (!req.file) {
      return fail(res, 'No file provided', 400);
    }

    const { section, subject, category } = req.body;

    if (!section) {
      return fail(res, 'Section is required', 400);
    }
    if (!subject?.trim()) {
      return fail(res, 'Subject is required', 400);
    }

    const file = await File.create({
      name:         req.file.originalname,
      subject:      subject.trim(),
      category:     category || undefined,
      section,
      size:         req.file.size,
      sizeLabel:    formatBytes(req.file.size),
      type:         req.file.mimetype.includes('pdf') ? 'pdf' : 'doc',
      uploadedBy:   req.user.id,
      filePath:     req.file.path,
      originalName: req.file.originalname,
    });

    await logActivity('Uploaded new file', getSectionLabel(section), '📄', req.user.id);
    return success(res, file, 'File uploaded successfully', 201);
  } catch (err) {
    next(err);
  }
}

export async function downloadFile(req, res, next) {
  try {
    const file = await File.findById(req.params.id);
    if (!file) {
      return fail(res, 'File not found', 404);
    }

    const absPath = path.resolve(file.filePath);
    if (!fs.existsSync(absPath)) {
      return fail(res, 'File not found on disk', 404);
    }

    res.download(absPath, file.originalName);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const file = await File.findById(req.params.id);
    if (!file) {
      return fail(res, 'File not found', 404);
    }

    // Only allow updating name and subject
    if (req.body.name)    file.name    = req.body.name.trim();
    if (req.body.subject) file.subject = req.body.subject.trim();
    await file.save();

    return success(res, file, 'File updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteFile(req, res, next) {
  try {
    const file = await File.findById(req.params.id);
    if (!file) {
      return fail(res, 'File not found', 404);
    }

    // Remove from disk
    try { fs.unlinkSync(path.resolve(file.filePath)); } catch (e) { /* ignore */ }

    await File.findByIdAndDelete(req.params.id);
    await logActivity('Deleted file', getSectionLabel(file.section), '🗑️', req.user.id);

    return success(res, {}, 'File deleted');
  } catch (err) {
    next(err);
  }
}
