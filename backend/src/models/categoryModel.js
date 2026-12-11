const pool = require('../config/db');

const getAllCategories = async () => {
    const result = await pool.query(
        `SELECT category_id, category_name, description
         FROM project_categories
         ORDER BY category_id ASC`
    );

    return result.rows;
};

module.exports = {
    getAllCategories,
};
