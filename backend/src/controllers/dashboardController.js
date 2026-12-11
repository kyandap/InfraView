const dashboardModel = require('../models/dashboardModel');

const getDashboard = async (req, res) => {
    try {
        const statistics = await dashboardModel.getDashboardStats(
            req.user
        );

        res.status(200).json({
            status: 'success',
            message: 'Dashboard statistics retrieved successfully',
            data: statistics,
        });
    } catch (error) {
        console.error('Get dashboard error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve dashboard statistics',
        });
    }
};

module.exports = {
    getDashboard,
};
