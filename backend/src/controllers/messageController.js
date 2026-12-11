const reportModel = require('../models/reportModel');

const getMessages = async (req, res) => {
    try {
        const reportId = Number(req.params.id);

        if (!Number.isInteger(reportId) || reportId < 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid report ID',
            });
        }

        const messages = await reportModel.getReportMessages(
            reportId,
            req.user
        );

        // Pastikan laporan memang ada dan warga berhak mengaksesnya.
        const report = await reportModel.getReportById(
            reportId,
            req.user
        );

        if (!report) {
            return res.status(404).json({
                status: 'error',
                message: 'Report not found',
            });
        }

        res.status(200).json({
            status: 'success',
            total: messages.length,
            data: messages,
        });
    } catch (error) {
        console.error('Get messages error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve messages',
        });
    }
};

const sendMessage = async (req, res) => {
    try {
        const reportId = Number(req.params.id);
        const { message } = req.body;

        if (!Number.isInteger(reportId) || reportId < 1) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid report ID',
            });
        }

        if (typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Message cannot be empty',
            });
        }

        const result = await reportModel.createReportMessage(
            reportId,
            req.user,
            message.trim()
        );

        if (!result) {
            return res.status(404).json({
                status: 'error',
                message: 'Report not found or access denied',
            });
        }

        res.status(201).json({
            status: 'success',
            message: 'Message sent successfully',
            data: result,
        });
    } catch (error) {
        console.error('Send message error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to send message',
        });
    }
};

module.exports = {
    getMessages,
    sendMessage,
};
