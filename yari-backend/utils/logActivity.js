import Activity from '../models/Activity.js';

export async function logActivity(action, section, icon, userId) {
  try {
    await Activity.create({
      action,
      section,
      icon,
      performedBy: userId,
    });
  } catch (e) {
    // Non-critical — log but don't throw
    console.error('Activity log failed:', e.message);
  }
}
