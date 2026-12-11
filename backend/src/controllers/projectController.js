const projectModel = require('../models/projectModel');

// Menampilkan semua proyek
const getProjects = async (req, res) => {
    try {
        const { category_id, status } = req.query;

        const projects = await projectModel.getAllProjects({
            category_id,
            status,
        });

        res.status(200).json({
            status: 'success',
            message: 'Projects retrieved successfully',
            total: projects.length,
            data: projects,
        });
    } catch (error) {
        console.error('Get projects error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve projects',
        });
    }
};

// Menampilkan detail proyek
const getProjectDetail = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid project ID',
            });
        }

        const project = await projectModel.getProjectById(id);

        if (!project) {
            return res.status(404).json({
                status: 'error',
                message: 'Project not found',
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Project detail retrieved successfully',
            data: project,
        });
    } catch (error) {
        console.error('Get project detail error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve project detail',
        });
    }
};


const createProject = async (req, res) => {
    try {
        const {
            project_name,
            category_id,
            description,
            location,
            latitude,
            longitude,
            budget,
            target_progress,
            start_date,
            end_date,
        } = req.body;

        // Validasi data wajib
        if (
            !project_name ||
            !category_id ||
            !location ||
            !budget ||
            !target_progress ||
            !start_date ||
            !end_date
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Please complete all required fields',
            });
        }

        if (
            !Number.isInteger(Number(category_id)) ||
            Number(category_id) < 1
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID',
            });
        }

        if (
            !Number.isFinite(Number(budget)) ||
            Number(budget) < 0 ||
            !Number.isFinite(Number(target_progress)) ||
            Number(target_progress) < 0 ||
            Number(target_progress) > 100
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid budget or target progress',
            });
        }

        if (
            latitude !== undefined &&
            latitude !== null &&
            (latitude === '' ||
                !Number.isFinite(Number(latitude)) ||
                Number(latitude) < -90 ||
                Number(latitude) > 90)
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid latitude',
            });
        }

        if (
            longitude !== undefined &&
            longitude !== null &&
            (longitude === '' ||
                !Number.isFinite(Number(longitude)) ||
                Number(longitude) < -180 ||
                Number(longitude) > 180)
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid longitude',
            });
        }

        if (
            isNaN(Date.parse(start_date)) ||
            isNaN(Date.parse(end_date)) ||
            new Date(end_date) < new Date(start_date)
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid project dates',
            });
        }

        const project = await projectModel.createProject({
            project_name: project_name.trim(),
            category_id: Number(category_id),
            description: description || null,
            location: location.trim(),
            latitude: latitude ?? null,
            longitude: longitude ?? null,
            budget: Number(budget),
            target_progress: Number(target_progress),
            start_date,
            end_date,
            managed_by: req.user.user_id,
        });

        res.status(201).json({
            status: 'success',
            message: 'Project created successfully',
            data: project,
        });
    } catch (error) {
        console.error('Create project error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to create project',
        });
    }
};


const updateProject = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid project ID',
            });
        }

        const existingProject = await projectModel.getProjectById(id);

        if (!existingProject) {
            return res.status(404).json({
                status: 'error',
                message: 'Project not found',
            });
        }

        const {
            project_name,
            category_id,
            description,
            location,
            latitude,
            longitude,
            budget,
            target_progress,
            start_date,
            end_date,
            status,
        } = req.body;

        const requiredFields = [
            project_name,
            category_id,
            location,
            budget,
            target_progress,
            start_date,
            end_date,
            status,
        ];

        if (requiredFields.some(value =>
            value === undefined || value === null || value === ''
        )) {
            return res.status(400).json({
                status: 'error',
                message: 'Please complete all required fields',
            });
        }

        const validStatuses = [
            'perencanaan',
            'berjalan',
            'ditunda',
            'selesai',
        ];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid project status',
            });
        }

        if (
            !Number.isInteger(Number(category_id)) ||
            Number(category_id) < 1 ||
            !Number.isFinite(Number(budget)) ||
            Number(budget) < 0 ||
            !Number.isFinite(Number(target_progress)) ||
            Number(target_progress) < 0 ||
            Number(target_progress) > 100
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category, budget, or target progress',
            });
        }

        if (
            latitude !== undefined &&
            latitude !== null &&
            (latitude === '' ||
                !Number.isFinite(Number(latitude)) ||
                Number(latitude) < -90 ||
                Number(latitude) > 90)
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid latitude',
            });
        }

        if (
            longitude !== undefined &&
            longitude !== null &&
            (longitude === '' ||
                !Number.isFinite(Number(longitude)) ||
                Number(longitude) < -180 ||
                Number(longitude) > 180)
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid longitude',
            });
        }

        if (
            isNaN(Date.parse(start_date)) ||
            isNaN(Date.parse(end_date)) ||
            new Date(end_date) < new Date(start_date)
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid project dates',
            });
        }

        const updatedProject = await projectModel.updateProject(id, {
            project_name: project_name.trim(),
            category_id: Number(category_id),
            description: description || null,
            location: location.trim(),
            latitude: latitude ?? null,
            longitude: longitude ?? null,
            budget: Number(budget),
            target_progress: Number(target_progress),
            start_date,
            end_date,
            status,
        });

        res.status(200).json({
            status: 'success',
            message: 'Project updated successfully',
            data: updatedProject,
        });
    } catch (error) {
        console.error('Update project error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to update project',
        });
    }
};

const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid project ID',
            });
        }

        const deletedProject = await projectModel.deleteProject(id);

        if (!deletedProject) {
            return res.status(404).json({
                status: 'error',
                message: 'Project not found',
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Project deleted successfully',
            data: deletedProject,
        });
    } catch (error) {
        console.error('Delete project error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to delete project',
        });
    }
};

module.exports = {
    getProjects,
    getProjectDetail,
    createProject,
    updateProject,
    deleteProject,
};
