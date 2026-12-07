import path from 'path';
import cloudinary, { configureCloudinary } from '../config/cloudinary.js';

const MAX_3D_RECOMMENDED_BYTES = 1.5 * 1024 * 1024; // 1.5 MB Draco target per PRD

const uploadBufferToCloudinary = (buffer, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    });
    stream.end(buffer);
  });

const ensureCloudinary = (res) => {
  const ready = configureCloudinary();
  if (!ready) {
    res.status(503).json({
      message:
        'Cloudinary credentials are not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.',
    });
    return false;
  }
  return true;
};

export const uploadImages = async (req, res, next) => {
  try {
    if (!ensureCloudinary(res)) return;
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please attach at least one image file' });
    }

    const uploads = await Promise.all(
      req.files.map((file) =>
        uploadBufferToCloudinary(file.buffer, {
          folder: 'novira/products/images',
          resource_type: 'image',
          transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        })
      )
    );

    const images = uploads.map((item, idx) => ({
      url: item.secure_url,
      publicId: item.public_id,
      alt: req.files[idx]?.originalname || 'Novira product image',
    }));

    return res.status(201).json({ images });
  } catch (error) {
    return next(error);
  }
};

export const uploadModel3d = async (req, res, next) => {
  try {
    if (!ensureCloudinary(res)) return;
    if (!req.file) {
      return res.status(400).json({ message: 'Please attach a .glb or .gltf 3D model file' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');
    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'novira/products/models3d',
      resource_type: 'raw',
      public_id: `${Date.now()}-${path.basename(req.file.originalname, path.extname(req.file.originalname))}`,
      format: ext,
    });

    return res.status(201).json({
      model3d: {
        url: result.secure_url,
        publicId: result.public_id,
        fileSizeBytes: req.file.size,
        format: ext === 'gltf' ? 'gltf' : 'glb',
        overRecommendedBudget: req.file.size > MAX_3D_RECOMMENDED_BYTES,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteUploadedAsset = async (req, res, next) => {
  try {
    if (!ensureCloudinary(res)) return;
    const { publicId, resourceType = 'image' } = req.body;
    if (!publicId) {
      return res.status(400).json({ message: 'publicId is required' });
    }

    const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    return res.json({ result });
  } catch (error) {
    return next(error);
  }
};
