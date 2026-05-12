import { Router } from 'express';
import { getAll, create, update, deleteNotice, downloadAttachment } from '../controllers/notices.controller.js';
import { verifyToken } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/adminOnly.js';
import { noticeUploadHandler } from '../middleware/uploadHandler.js';

const router = Router();

router.get('/',                getAll);
router.get('/:id/attachment',  downloadAttachment);
router.post('/',               verifyToken, requireAdmin, noticeUploadHandler, create);
router.put('/:id',             verifyToken, requireAdmin, noticeUploadHandler, update);
router.delete('/:id',          verifyToken, requireAdmin, deleteNotice);

export default router;
