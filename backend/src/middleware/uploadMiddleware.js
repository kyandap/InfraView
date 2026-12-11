const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const uploadDir = path.join(__dirname, '../../uploads');

fs.mkdirSync(uploadDir, { recursive: true });

const allowedTypes = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'video/mp4': '.mp4',
    'video/webm': '.webm',
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const extension = allowedTypes[file.mimetype];
        cb(null, `${crypto.randomUUID()}${extension}`);
    },
});

const upload = multer({
    storage,
    limits: {
        fileSize: 20 * 1024 * 1024,
    },
    fileFilter: (req, file, cb) => {
        if (allowedTypes[file.mimetype]) {
            cb(null, true);
        } else {
            cb(new Error('Only JPG, PNG, WEBP, MP4, and WEBM files are allowed'));
        }
    },
});

module.exports = upload;
