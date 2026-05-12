import { Router } from 'express';
import { getFiles, upload, downloadFile, update, deleteFile } from '../controllers/files.controller.js';
import { verifyToken } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/adminOnly.js';
import { uploadHandler } from '../middleware/uploadHandler.js';

const router = Router();

router.get('/',              getFiles);
router.get('/:id/download',  downloadFile);
router.post('/upload',       verifyToken, requireAdmin, uploadHandler, upload);
router.put('/:id',           verifyToken, requireAdmin, update);
router.delete('/:id',        verifyToken, requireAdmin, deleteFile);

export default router;
