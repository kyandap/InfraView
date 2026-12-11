const pool = require('../config/db');

const getDashboardStats = async (user) => {
    const reportCondition =
        user.role === 'warga' ? 'WHERE user_id = $1' : '';

    const reportValues =
        user.role === 'warga' ? [user.user_id] : [];

    const projectResult = await pool.query(`
        SELECT
            COUNT(*) AS total_projects,
            COUNT(*) FILTER (
                WHERE status = 'perencanaan'
            ) AS planning_projects,
            COUNT(*) FILTER (
                WHERE status = 'berjalan'
            ) AS ongoing_projects,
            COUNT(*) FILTER (
                WHERE status = 'ditunda'
            ) AS postponed_projects,
            COUNT(*) FILTER (
                WHERE status = 'selesai'
            ) AS completed_projects,
            COALESCE(SUM(budget), 0) AS total_budget,
            COALESCE(AVG(actual_progress), 0) AS average_progress
        FROM projects
    `);

    const reportResult = await pool.query(
        `SELECT
            COUNT(*) AS total_reports,
            COUNT(*) FILTER (
                WHERE status = 'menunggu_verifikasi'
            ) AS pending_reports,
            COUNT(*) FILTER (
                WHERE status = 'diteruskan'
            ) AS forwarded_reports,
            COUNT(*) FILTER (
                WHERE status = 'dalam_penanganan'
            ) AS handling_reports,
            COUNT(*) FILTER (
                WHERE status = 'selesai'
            ) AS completed_reports,
            COUNT(*) FILTER (
                WHERE status = 'ditolak'
            ) AS rejected_reports
         FROM reports
         ${reportCondition}`,
        reportValues
    );

    const toNumbers = (row) => {
        return Object.fromEntries(
            Object.entries(row).map(([key, value]) => [
                key,
                Number(value),
            ])
        );
    };

    return {
        role: user.role,
        projects: toNumbers(projectResult.rows[0]),
        reports: toNumbers(reportResult.rows[0]),
    };
};

module.exports = {
    getDashboardStats,
};
