
const express = require('express');
const router = express.Router();

const {
    getProjects,
    getProjectDetail,
    createProject,
    updateProject,
    deleteProject,
} = require('../controllers/projectController');

const {
    authenticateToken,
    authorizeRole,
} = require('../middleware/authMiddleware');

// Semua pengguna dapat melihat proyek
router.get('/', getProjects);
router.get('/:id', getProjectDetail);

// Hanya PUPR yang dapat menambahkan proyek
router.post(
    '/',
    authenticateToken,
    authorizeRole('pupr'),
    createProject
);

// Hanya PUPR yang dapat mengubah proyek
router.put(
    '/:id',
    authenticateToken,
    authorizeRole('pupr'),
    updateProject
);

// Hanya PUPR yang dapat menghapus proyek
router.delete(
    '/:id',
    authenticateToken,
    authorizeRole('pupr'),
    deleteProject
);

module.exports = router;
