import multer from 'multer';
import path from 'path';
import fs from 'fs';

// --- File uploads (answer-scripts, crt) ---
const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const section = req.body.section || 'general';
    const dir = path.join(process.env.UPLOAD_DIR || 'uploads', section);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + ext);
  },
});

// --- Notice attachment uploads ---
const noticeStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync('uploads/notices', { recursive: true });
    cb(null, 'uploads/notices');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + ext);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/png',
    'image/jpeg',
    'image/jpg',
  ];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('File type not allowed. Only PDF, DOC, DOCX, PNG, JPG allowed.'), false);
  }
};

const limits = {
  fileSize: parseInt(process.env.MAX_FILE_SIZE_MB || '10') * 1024 * 1024,
};

export const multerUpload = multer({ storage: fileStorage, fileFilter, limits }).single('file');
export const multerNotices = multer({ storage: noticeStorage, fileFilter, limits }).single('file');
