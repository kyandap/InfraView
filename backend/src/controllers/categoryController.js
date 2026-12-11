const categoryModel = require('../models/categoryModel');

const getCategories = async (req, res) => {
    try {
        const categories = await categoryModel.getAllCategories();

        res.status(200).json({
            status: 'success',
            message: 'Categories retrieved successfully',
            data: categories,
        });
    } catch (error) {
        console.error('Get categories error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve categories',
        });
    }
};

module.exports = {
    getCategories,
};
