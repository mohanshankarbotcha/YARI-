import { Router } from 'express';
import { getStats, getActivity, getStorage, clearAll } from '../controllers/admin.controller.js';
import { verifyToken } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/adminOnly.js';

const router = Router();

// All admin routes require auth + admin role
router.use(verifyToken, requireAdmin);

router.get('/stats',       getStats);
router.get('/activity',    getActivity);
router.get('/storage',     getStorage);
router.delete('/clear-all', clearAll);

export default router;
