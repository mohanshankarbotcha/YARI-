import { Router } from 'express';
import { get, save } from '../controllers/timetable.controller.js';
import { verifyToken } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/adminOnly.js';

const router = Router();

router.get('/',  get);
router.put('/',  verifyToken, requireAdmin, save);

export default router;
