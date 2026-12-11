const express = require('express');
const router = express.Router();
const {
    getMessages,
    sendMessage,
} = require('../controllers/messageController');

const {
    getReports,
    getReportDetail,
    createReport,
    updateReportStatus,
} = require('../controllers/reportController');

const {
    authenticateToken,
    authorizeRole,
} = require('../middleware/authMiddleware');

router.use(authenticateToken);

// Warga dan PUPR bisa melihat daftar laporan
router.get('/', getReports);

// Warga hanya bisa membuat laporan
router.post('/', authorizeRole('warga'), createReport);

// PUPR mengubah status laporan
router.patch(
    '/:id/status',
    authorizeRole('pupr'),
    updateReportStatus
);

router.get('/:id/messages', getMessages);
router.post('/:id/messages', sendMessage);

// Detail laporan
router.get('/:id', getReportDetail);

module.exports = router;
