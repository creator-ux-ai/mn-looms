const multer = require('multer');
const path = require('path');
const fs = require('fs');

function ensureDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function createImageUploader(subFolder) {
  const targetDir = path.join(__dirname, '..', 'uploads', subFolder);
  ensureDirectory(targetDir);

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      ensureDirectory(targetDir);
      cb(null, targetDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const baseName = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 40);
      cb(null, `${Date.now()}-${baseName}${ext}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WEBP, or SVG image files are allowed.'), false);
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  });
}

const uploadProductImage = createImageUploader('products');
const uploadPaymentScreenshot = createImageUploader('payments');

module.exports = { uploadProductImage, uploadPaymentScreenshot };
