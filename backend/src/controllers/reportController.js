const reportModel = require('../models/reportModel');

const getReports = async (req, res) => {
    try {
        const reports = await reportModel.getAllReports(req.user);

        res.status(200).json({
            status: 'success',
            total: reports.length,
            data: reports,
        });
    } catch (error) {
        console.error('Get reports error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve reports',
        });
    }
};

const getReportDetail = async (req, res) => {
    try {
        const reportId = Number(req.params.id);

        if (!Number.isInteger(reportId) || reportId < 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid report ID',
            });
        }

        const report = await reportModel.getReportById(reportId, req.user);

        if (!report) {
            return res.status(404).json({
                status: 'error',
                message: 'Report not found',
            });
        }

        res.status(200).json({
            status: 'success',
            data: report,
        });
    } catch (error) {
        console.error('Get report detail error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve report',
        });
    }
};

const createReport = async (req, res) => {
    try {
        const {
            title,
            description,
            infrastructure_type,
            location,
            latitude,
            longitude,
            media = [],
        } = req.body;

        if (
            !title?.trim() ||
            !description?.trim() ||
            !infrastructure_type?.trim() ||
            !location?.trim()
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Title, description, infrastructure type, and location are required',
            });
        }

        if (!Array.isArray(media)) {
            return res.status(400).json({
                status: 'error',
                message: 'Media must be an array',
            });
        }

        if (
            (latitude !== undefined &&
                (latitude < -90 || latitude > 90)) ||
            (longitude !== undefined &&
                (longitude < -180 || longitude > 180))
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid latitude or longitude',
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

        const report = await reportModel.createReport(req.user.user_id, {
            title: title.trim(),
            description: description.trim(),
            infrastructure_type: infrastructure_type.trim(),
            location: location.trim(),
            latitude,
            longitude,
            media,
        });

        res.status(201).json({
            status: 'success',
            message: 'Report created successfully',
            data: report,
        });
    } catch (error) {
        console.error('Create report error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to create report',
        });
    }
};

const updateReportStatus = async (req, res) => {
    try {
        const reportId = Number(req.params.id);
        const { status, notes } = req.body;

        const allowedStatuses = [
            'menunggu_verifikasi',
            'diteruskan',
            'dalam_penanganan',
            'selesai',
            'ditolak',
        ];

        if (!Number.isInteger(reportId) || reportId < 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid report ID',
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid report status',
            });
        }

        const report = await reportModel.updateReportStatus(
            reportId,
            req.user.user_id,
            status,
            notes
        );

        if (!report) {
            return res.status(404).json({
                status: 'error',
                message: 'Report not found',
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Report status updated successfully',
            data: report,
        });
    } catch (error) {
        console.error('Update report status error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to update report status',
        });
    }
};

module.exports = {
    getReports,
    getReportDetail,
    createReport,
    updateReportStatus,
};
