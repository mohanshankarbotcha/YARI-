import Timetable from '../models/Timetable.js';
import { success, fail } from '../utils/respond.js';
import { logActivity } from '../utils/logActivity.js';

export async function get(req, res, next) {
  try {
    const timetable = await Timetable.getSingleton();
    return success(res, timetable.data);
  } catch (err) {
    next(err);
  }
}

export async function save(req, res, next) {
  try {
    const { data } = req.body;

    // Validate: 6 rows × 7 columns
    if (!Array.isArray(data) || data.length !== 6) {
      return fail(res, 'Timetable must have 6 rows', 400);
    }
    for (const row of data) {
      if (!Array.isArray(row) || row.length !== 7) {
        return fail(res, 'Each row must have 7 columns', 400);
      }
    }

    const timetable = await Timetable.getSingleton();
    timetable.data      = data;
    timetable.updatedBy = req.user.id;
    timetable.updatedAt = new Date();
    await timetable.save();

    await logActivity('Updated timetable', 'Time Table', '🕐', req.user.id);
    return success(res, data, 'Timetable saved');
  } catch (err) {
    next(err);
  }
}
