const express = require('express');
const router = express.Router();

const {
    authenticateToken,
    authorizeRole,
} = require('../middleware/authMiddleware');

// Hanya warga yang bisa mengakses
router.get(
    '/warga',
    authenticateToken,
    authorizeRole('warga'),
    (req, res) => {
        res.json({
            status: 'success',
            message: 'Warga access granted',
            user: req.user,
        });
    }
);

// Hanya PUPR yang bisa mengakses
router.get(
    '/pupr',
    authenticateToken,
    authorizeRole('pupr'),
    (req, res) => {
        res.json({
            status: 'success',
            message: 'PUPR access granted',
            user: req.user,
        });
    }
);

module.exports = router;
