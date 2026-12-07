import multer from 'multer';
import path from 'path';

const storage = multer.memoryStorage();

const imageAllowedExt = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
const modelAllowedExt = new Set(['.glb', '.gltf']);

export const uploadImagesMiddleware = multer({
  storage,
  limits: { fileSize: 6 * 1024 * 1024, files: 4 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!imageAllowedExt.has(ext) && !file.mimetype.startsWith('image/')) {
      return cb(new Error('Only JPG, PNG, WebP, or AVIF image files are allowed'));
    }
    return cb(null, true);
  },
});

export const uploadModel3dMiddleware = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!modelAllowedExt.has(ext)) {
      return cb(new Error('Only .glb or .gltf 3D model files are allowed'));
    }
    return cb(null, true);
  },
});
