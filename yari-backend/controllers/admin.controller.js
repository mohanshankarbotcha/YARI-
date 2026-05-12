import File from '../models/File.js';
import Notice from '../models/Notice.js';
import Activity from '../models/Activity.js';
import Timetable, { DEFAULT_TIMETABLE } from '../models/Timetable.js';
import { success, fail } from '../utils/respond.js';
import path from 'path';
import fs from 'fs';

export async function getStats(req, res, next) {
  try {
    const [answerScriptsCount, crtCount, noticesCount, storageResult] = await Promise.all([
      File.countDocuments({ section: 'answer-scripts' }),
      File.countDocuments({ section: 'crt' }),
      Notice.countDocuments(),
      File.aggregate([{ $group: { _id: null, total: { $sum: '$size' } } }]),
    ]);

    const totalUsedBytes = storageResult[0]?.total || 0;
    const storageMB = totalUsedBytes / 1024 / 1024;

    return success(res, {
      answerScriptsCount,
      crtCount,
      noticesCount,
      storageUsedBytes: totalUsedBytes,
      storageUsedMB:    parseFloat(storageMB.toFixed(1)),
      storageLimitMB:   1024,
    });
  } catch (err) {
    next(err);
  }
}

export async function getActivity(req, res, next) {
  try {
    const activities = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(10);

    return success(res, activities);
  } catch (err) {
    next(err);
  }
}

export async function getStorage(req, res, next) {
  try {
    const sectionLabels = { 'answer-scripts': 'Answer Scripts', 'crt': 'CRT' };
    const sectionColors = { 'answer-scripts': '#e91e8c', 'crt': '#7c3aed' };

    const [totalResult, breakdown, noticeCountResult] = await Promise.all([
      File.aggregate([{ $group: { _id: null, total: { $sum: '$size' } } }]),
      File.aggregate([
        { $group: { _id: '$section', count: { $sum: 1 }, bytes: { $sum: '$size' } } },
      ]),
      Notice.aggregate([
        { $match: { attachment: { $ne: null } } },
        { $count: 'count' },
      ]),
    ]);

    const totalBytes = totalResult[0]?.total || 0;
    const noticeAttachmentCount = noticeCountResult[0]?.count || 0;
    const noticeBytes = noticeAttachmentCount * 102400; // ~100KB average

    const breakdownData = breakdown.map((item) => ({
      section: item._id,
      count:   item.count,
      bytes:   item.bytes,
      label:   sectionLabels[item._id] || item._id,
      color:   sectionColors[item._id] || '#6b7280',
    }));

    breakdownData.push({
      section: 'notices',
      count:   noticeAttachmentCount,
      bytes:   noticeBytes,
      label:   'Notices',
      color:   '#2563eb',
    });

    breakdownData.push({
      section: 'timetable',
      count:   1,
      bytes:   0,
      label:   'Timetable',
      color:   '#059669',
    });

    return success(res, {
      totalUsedBytes: totalBytes,
      limitBytes:     1073741824, // 1 GB
      breakdown:      breakdownData,
    });
  } catch (err) {
    next(err);
  }
}

export async function clearAll(req, res, next) {
  try {
    // Safety: re-check admin role
    if (req.user.role !== 'admin') {
      return fail(res, 'Admin access required', 403);
    }

    // 1. Delete all files from disk
    const allFiles = await File.find();
    for (const f of allFiles) {
      try { fs.unlinkSync(path.resolve(f.filePath)); } catch (e) { /* ignore */ }
    }

    // 2. Delete all notice attachments from disk
    const allNotices = await Notice.find({ attachment: { $exists: true, $ne: null } });
    for (const n of allNotices) {
      try { fs.unlinkSync(path.resolve('.' + n.attachment)); } catch (e) { /* ignore */ }
    }

    // 3. Drop all data
    await File.deleteMany({});
    await Notice.deleteMany({});
    await Activity.deleteMany({});

    // Reset timetable to default (don't delete the singleton)
    const tt = await Timetable.getSingleton();
    tt.data = DEFAULT_TIMETABLE;
    await tt.save();

    return success(res, {}, 'All data cleared');
  } catch (err) {
    next(err);
  }
}
