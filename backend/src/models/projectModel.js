const pool = require('../config/db');

// Mengambil semua proyek
const getAllProjects = async (filters = {}) => {
    let query = `
        SELECT
            p.project_id,
            p.project_name,
            p.description,
            p.location,
            p.latitude,
            p.longitude,
            p.budget,
            p.target_progress,
            p.actual_progress,
            p.start_date,
            p.end_date,
            p.status,
            p.created_at,
            pc.category_id,
            pc.category_name,
            u.name AS manager_name
        FROM projects p
        JOIN project_categories pc
            ON p.category_id = pc.category_id
        JOIN users u
            ON p.managed_by = u.user_id
        WHERE 1=1
    `;

    const values = [];

    if (filters.category_id) {
        values.push(filters.category_id);
        query += ` AND p.category_id = $${values.length}`;
    }

    if (filters.status) {
        values.push(filters.status);
        query += ` AND p.status = $${values.length}`;
    }

    query += ' ORDER BY p.created_at DESC';

    const result = await pool.query(query, values);

    return result.rows;
};

// Mengambil detail satu proyek
const getProjectById = async (projectId) => {
    const result = await pool.query(
        `SELECT
            p.project_id,
            p.project_name,
            p.description,
            p.location,
            p.latitude,
            p.longitude,
            p.budget,
            p.target_progress,
            p.actual_progress,
            p.start_date,
            p.end_date,
            p.status,
            p.created_at,
            p.updated_at,
            pc.category_id,
            pc.category_name,
            u.name AS manager_name
         FROM projects p
         JOIN project_categories pc
            ON p.category_id = pc.category_id
         JOIN users u
            ON p.managed_by = u.user_id
         WHERE p.project_id = $1`,
        [projectId]
    );

    return result.rows[0];
};


const createProject = async (projectData) => {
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
        managed_by,
    } = projectData;

    const result = await pool.query(
        `INSERT INTO projects (
            project_name,
            category_id,
            description,
            location,
            latitude,
            longitude,
            budget,
            target_progress,
            actual_progress,
            start_date,
            end_date,
            status,
            managed_by
        )
        VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, 0,
            $9, $10, 'perencanaan', $11
        )
        RETURNING *`,
        [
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
            managed_by,
        ]
    );

    return result.rows[0];
};


const updateProject = async (projectId, projectData) => {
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
    } = projectData;

    const result = await pool.query(
        `UPDATE projects
         SET
            project_name = $1,
            category_id = $2,
            description = $3,
            location = $4,
            latitude = $5,
            longitude = $6,
            budget = $7,
            target_progress = $8,
            start_date = $9,
            end_date = $10,
            status = $11,
            updated_at = CURRENT_TIMESTAMP
         WHERE project_id = $12
         RETURNING *`,
        [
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
            projectId,
        ]
    );

    return result.rows[0];
};

const deleteProject = async (projectId) => {
    const result = await pool.query(
        `DELETE FROM projects
         WHERE project_id = $1
         RETURNING project_id, project_name`,
        [projectId]
    );

    return result.rows[0];
};

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
};
