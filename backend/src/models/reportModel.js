const pool = require('../config/db');

const getAllReports = async (user) => {
    let query = `
        SELECT
            r.report_id,
            r.user_id,
            r.title,
            r.description,
            r.infrastructure_type,
            r.location,
            r.latitude,
            r.longitude,
            r.status,
            r.created_at,
            r.updated_at,
            u.name AS reporter_name
        FROM reports r
        JOIN users u ON r.user_id = u.user_id
    `;

    const values = [];

    if (user.role === 'warga') {
        values.push(user.user_id);
        query += ` WHERE r.user_id = $1`;
    }

    query += ` ORDER BY r.created_at DESC`;

    const result = await pool.query(query, values);
    return result.rows;
};

const getReportById = async (reportId, user) => {
    const values = [reportId];

    let query = `
        SELECT
            r.*,
            u.name AS reporter_name
        FROM reports r
        JOIN users u ON r.user_id = u.user_id
        WHERE r.report_id = $1
    `;

    if (user.role === 'warga') {
        values.push(user.user_id);
        query += ` AND r.user_id = $2`;
    }

    const result = await pool.query(query, values);
    const report = result.rows[0];

    if (!report) return null;

    const mediaResult = await pool.query(
        `SELECT media_id, media_url, media_type, caption, uploaded_at
         FROM report_media
         WHERE report_id = $1
         ORDER BY media_id ASC`,
        [reportId]
    );

    const historyResult = await pool.query(
        `SELECT
            h.history_id,
            h.old_status,
            h.new_status,
            h.notes,
            h.changed_at,
            u.name AS changed_by_name
         FROM report_status_history h
         JOIN users u ON h.changed_by = u.user_id
         WHERE h.report_id = $1
         ORDER BY h.changed_at DESC`,
        [reportId]
    );

    return {
        ...report,
        media: mediaResult.rows,
        status_history: historyResult.rows,
    };
};

const createReport = async (userId, data) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const result = await client.query(
            `INSERT INTO reports
                (user_id, title, description, infrastructure_type,
                 location, latitude, longitude, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, 'menunggu_verifikasi')
             RETURNING *`,
            [
                userId,
                data.title,
                data.description,
                data.infrastructure_type,
                data.location,
                data.latitude ?? null,
                data.longitude ?? null,
            ]
        );

        const report = result.rows[0];

        for (const item of data.media || []) {
            await client.query(
                `INSERT INTO report_media
                    (report_id, media_url, media_type, caption)
                 VALUES ($1, $2, $3, $4)`,
                [
                    report.report_id,
                    item.media_url,
                    item.media_type,
                    item.caption || null,
                ]
            );
        }

        await client.query('COMMIT');

        return report;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

const updateReportStatus = async (
    reportId,
    userId,
    newStatus,
    notes
) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const currentResult = await client.query(
            `SELECT status FROM reports
             WHERE report_id = $1
             FOR UPDATE`,
            [reportId]
        );

        if (currentResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return null;
        }

        const oldStatus = currentResult.rows[0].status;

        const updateResult = await client.query(
            `UPDATE reports
             SET status = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE report_id = $2
             RETURNING *`,
            [newStatus, reportId]
        );

        await client.query(
            `INSERT INTO report_status_history
                (report_id, changed_by, old_status, new_status, notes)
             VALUES ($1, $2, $3, $4, $5)`,
            [reportId, userId, oldStatus, newStatus, notes || null]
        );

        await client.query('COMMIT');

        return updateResult.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};


const getReportMessages = async (reportId, user) => {
    const values = [reportId];

    let query = `
        SELECT
            rm.message_id,
            rm.report_id,
            rm.sender_id,
            rm.message,
            rm.sent_at,
            u.name AS sender_name,
            u.role AS sender_role
        FROM report_messages rm
        JOIN users u ON rm.sender_id = u.user_id
        JOIN reports r ON rm.report_id = r.report_id
        WHERE rm.report_id = $1
    `;

    if (user.role === 'warga') {
        values.push(user.user_id);
        query += ` AND r.user_id = $2`;
    }

    query += ` ORDER BY rm.sent_at ASC`;

    const result = await pool.query(query, values);

    return result.rows;
};

const createReportMessage = async (reportId, user, message) => {
    const result = await pool.query(
        `INSERT INTO report_messages
            (report_id, sender_id, message)
         SELECT $1, $2, $3
         WHERE EXISTS (
             SELECT 1 FROM reports
             WHERE report_id = $1
             AND ($4 = 'pupr' OR user_id = $2)
         )
         RETURNING message_id, report_id, sender_id, message, sent_at`,
        [reportId, user.user_id, message, user.role]
    );

    if (result.rows.length === 0) return null;

    const createdMessage = result.rows[0];

    const senderResult = await pool.query(
        `SELECT name, role FROM users WHERE user_id = $1`,
        [user.user_id]
    );

    return {
        ...createdMessage,
        sender_name: senderResult.rows[0].name,
        sender_role: senderResult.rows[0].role,
    };
};

module.exports = {
    getAllReports,
    getReportById,
    createReport,
    updateReportStatus,
    getReportMessages,
    createReportMessage,
};
