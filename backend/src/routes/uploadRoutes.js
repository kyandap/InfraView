const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');
const { authenticateToken } = require('../middleware/authMiddleware');

router.post('/', authenticateToken, (req, res) => {
    upload.single('file')(req, res, (error) => {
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

        const fileUrl =
            `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

        return res.status(201).json({
            status: 'success',
            message: 'File uploaded successfully',
            data: {
                filename: req.file.filename,
                original_name: req.file.originalname,
                mime_type: req.file.mimetype,
                size: req.file.size,
                media_type: req.file.mimetype.startsWith('image/')
                    ? 'image'
                    : 'video',
                media_url: fileUrl,
            },
        });
    });
});

module.exports = router;
