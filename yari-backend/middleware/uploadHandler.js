import { multerUpload, multerNotices } from '../config/multer.js';
import { fail } from '../utils/respond.js';

export function uploadHandler(req, res, next) {
  multerUpload(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return fail(res, `File too large. Max ${process.env.MAX_FILE_SIZE_MB}MB`, 400);
    }
    return fail(res, err.message, 400);
  });
}

export function noticeUploadHandler(req, res, next) {
  multerNotices(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return fail(res, `File too large. Max ${process.env.MAX_FILE_SIZE_MB}MB`, 400);
    }
    return fail(res, err.message, 400);
  });
}
