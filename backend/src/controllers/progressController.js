const progressModel = require('../models/progressModel');

const getProjectProgress = async (req, res) => {
    try {
        const projectId = Number(req.params.projectId);

        if (!Number.isInteger(projectId) || projectId < 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid project ID',
            });
        }

        const progress = await progressModel.getProjectProgress(projectId);

        res.status(200).json({
            status: 'success',
            total: progress.length,
            data: progress,
        });
    } catch (error) {
        console.error('Get project progress error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve project progress',
        });
    }
};

const createProjectProgress = async (req, res) => {
    try {
        const projectId = Number(req.params.projectId);
        const { progress_percentage, description, media = [] } = req.body;

        if (!Number.isInteger(projectId) || projectId < 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid project ID',
            });
        }

        const percentage = Number(progress_percentage);

        if (
            progress_percentage === undefined ||
            !Number.isFinite(percentage) ||
            percentage < 0 ||
            percentage > 100
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Progress percentage must be between 0 and 100',
            });
        }

        if (!description || !description.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Description is required',
            });
        }

        if (!Array.isArray(media)) {
            return res.status(400).json({
                status: 'error',
                message: 'Media must be an array',
            });
        }

        for (const item of media) {
            if (
                !item.media_url ||
                !['image', 'video'].includes(item.media_type) ||
                !/^https?:\/\/\S+$/i.test(item.media_url)
            ) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Each media item needs a valid URL and type (image/video)',
                });
            }
        }

        const progress = await progressModel.createProjectProgress(
            projectId,
            req.user.user_id,
            percentage,
            description.trim(),
            media
        );

        if (!progress) {
            return res.status(404).json({
                status: 'error',
                message: 'Project not found',
            });
        }

        res.status(201).json({
            status: 'success',
            message: 'Project progress created successfully',
            data: progress,
        });
    } catch (error) {
        console.error('Create project progress error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to create project progress',
        });
    }
};

module.exports = {
    getProjectProgress,
    createProjectProgress,
};
