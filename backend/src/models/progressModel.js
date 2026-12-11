const pool = require('../config/db');

const getProjectProgress = async (projectId) => {
    const result = await pool.query(
        `SELECT
            pp.progress_id,
            pp.project_id,
            pp.updated_by,
            pp.progress_percentage,
            pp.description,
            pp.created_at,
            u.name AS updater_name,
            pm.media_id,
            pm.media_url,
            pm.media_type,
            pm.caption
         FROM project_progress pp
         JOIN users u ON pp.updated_by = u.user_id
         LEFT JOIN progress_media pm ON pp.progress_id = pm.progress_id
         WHERE pp.project_id = $1
         ORDER BY pp.created_at DESC, pm.media_id ASC`,
        [projectId]
    );

    const progressMap = new Map();

    for (const row of result.rows) {
        if (!progressMap.has(row.progress_id)) {
            progressMap.set(row.progress_id, {
                progress_id: row.progress_id,
                project_id: row.project_id,
                updated_by: row.updated_by,
                updater_name: row.updater_name,
                progress_percentage: row.progress_percentage,
                description: row.description,
                created_at: row.created_at,
                media: [],
            });
        }

        if (row.media_id) {
            progressMap.get(row.progress_id).media.push({
                media_id: row.media_id,
                media_url: row.media_url,
                media_type: row.media_type,
                caption: row.caption,
            });
        }
    }

    return Array.from(progressMap.values());
};

const createProjectProgress = async (
    projectId,
    userId,
    percentage,
    description,
    media = []
) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const project = await client.query(
            'SELECT project_id FROM projects WHERE project_id = $1',
            [projectId]
        );

        if (project.rows.length === 0) {
            await client.query('ROLLBACK');
            return null;
        }

        const progressResult = await client.query(
            `INSERT INTO project_progress
                (project_id, updated_by, progress_percentage, description)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [projectId, userId, percentage, description]
        );

        const progress = progressResult.rows[0];

        for (const item of media) {
            await client.query(
                `INSERT INTO progress_media
                    (progress_id, media_url, media_type, caption)
                 VALUES ($1, $2, $3, $4)`,
                [
                    progress.progress_id,
                    item.media_url,
                    item.media_type,
                    item.caption || null,
                ]
            );
        }

        await client.query(
            `UPDATE projects
             SET actual_progress = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE project_id = $2`,
            [percentage, projectId]
        );

        await client.query('COMMIT');

        return {
            ...progress,
            media,
        };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

module.exports = {
    getProjectProgress,
    createProjectProgress,
};
