const express = require('express');
const router = express.Router();

const {
    register,
    login,
} = require('../controllers/authController');

const {
    authenticateToken,
} = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);

// Endpoint untuk menguji JWT
router.get('/verify', authenticateToken, (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Token is valid',
        user: req.user,
    });
});

module.exports = router;
