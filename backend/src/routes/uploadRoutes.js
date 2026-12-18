
const express = require('express');
const router = express.Router();
const { v2: cloudinary } = require('cloudinary');

const upload = require('../middleware/uploadMiddleware');
const { authenticateToken } = require('../middleware/authMiddleware');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

console.log('Cek Cloudinary di uploadRoutes:', {
    cloud_name: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
    api_key: Boolean(process.env.CLOUDINARY_API_KEY),
    api_secret: Boolean(process.env.CLOUDINARY_API_SECRET),
});

router.post('/', authenticateToken, (req, res) => {
    upload.single('file')(req, res, async (error) => {
        if (error) {
            return res.status(400).json({
                status: 'error',
                message: error.message,
            });
        }

        if (!req.file) {
            return res.status(400).json({
                status: 'error',
                message: 'Please select a file',
            });
        }

        try {
            const isVideo = req.file.mimetype.startsWith('video/');

            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        resource_type: isVideo ? 'video' : 'image',
                        folder: 'infraview',
                        public_id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                    },
                    (err, uploadedFile) => {
                        if (err) reject(err);
                        else resolve(uploadedFile);
                    }
                );

                stream.end(req.file.buffer);
            });

            return res.status(201).json({
                status: 'success',
                message: 'File uploaded successfully',
                data: {
                    filename: result.public_id,
                    original_name: req.file.originalname,
                    mime_type: req.file.mimetype,
                    size: req.file.size,
                    media_type: isVideo ? 'video' : 'image',
                    media_url: result.secure_url,
                },
            });
        } catch (err) {
            console.error('Cloudinary upload error:', err);

            return res.status(500).json({
                status: 'error',
                message: 'Failed to upload file to Cloudinary',
            });
        }
    });
});

module.exports = router;
