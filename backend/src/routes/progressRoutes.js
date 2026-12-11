const express = require('express');
const router = express.Router({ mergeParams: true });

const {
    getProjectProgress,
    createProjectProgress,
} = require('../controllers/progressController');

const {
    authenticateToken,
    authorizeRole,
} = require('../middleware/authMiddleware');

router.get('/', getProjectProgress);

router.post(
    '/',
    authenticateToken,
    authorizeRole('pupr'),
    createProjectProgress
);

module.exports = router;
