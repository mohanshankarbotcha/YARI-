import Notice from '../models/Notice.js';
import { success, fail } from '../utils/respond.js';
import { logActivity } from '../utils/logActivity.js';
import path from 'path';
import fs from 'fs';

export async function getAll(req, res, next) {
  try {
    const notices = await Notice.find().sort({ createdAt: -1 });
    return success(res, notices);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const { title, body } = req.body;

    if (!title?.trim()) {
      return fail(res, 'Title is required', 400);
    }
    if (!body?.trim()) {
      return fail(res, 'Body is required', 400);
    }

    const noticeData = {
      title:    title.trim(),
      body:     body.trim(),
      postedBy: req.user.id,
    };

    if (req.file) {
      noticeData.attachment     = `/uploads/notices/${req.file.filename}`;
      noticeData.attachmentName = req.file.originalname;
    }

    const notice = await Notice.create(noticeData);
    await logActivity('Posted notice', 'Notice Board', '📋', req.user.id);

    return success(res, notice, 'Notice created', 201);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return fail(res, 'Notice not found', 404);
    }

    if (req.body.title) notice.title = req.body.title.trim();
    if (req.body.body)  notice.body  = req.body.body.trim();

    if (req.file) {
      // Delete old attachment from disk if exists
      if (notice.attachment) {
        try { fs.unlinkSync(path.resolve('.' + notice.attachment)); } catch (e) { /* ignore */ }
      }
      notice.attachment     = `/uploads/notices/${req.file.filename}`;
      notice.attachmentName = req.file.originalname;
    }

    await notice.save();
    return success(res, notice, 'Notice updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteNotice(req, res, next) {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return fail(res, 'Notice not found', 404);
    }

    if (notice.attachment) {
      try { fs.unlinkSync(path.resolve('.' + notice.attachment)); } catch (e) { /* ignore */ }
    }

    await Notice.findByIdAndDelete(req.params.id);
    return success(res, {}, 'Notice deleted');
  } catch (err) {
    next(err);
  }
}

export async function downloadAttachment(req, res, next) {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice?.attachment) {
      return fail(res, 'No attachment', 404);
    }

    const absPath = path.resolve('.' + notice.attachment);
    if (!fs.existsSync(absPath)) {
      return fail(res, 'File not found', 404);
    }

    res.download(absPath, notice.attachmentName || 'attachment');
  } catch (err) {
    next(err);
  }
}
