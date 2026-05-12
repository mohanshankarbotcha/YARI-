import { Router } from 'express';
import { login, logout, getProfile } from '../controllers/auth.controller.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

// Auth rate limiter is applied in server.js to POST /api/auth/login
router.post('/login',   login);
router.post('/logout',  verifyToken, logout);
router.get('/profile',  verifyToken, getProfile);

export default router;
