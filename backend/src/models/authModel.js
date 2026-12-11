const pool = require('../config/db');

const findUserByEmail = async (email) => {
    const result = await pool.query(
        `SELECT user_id, name, email, password, role
         FROM users
         WHERE email = $1`,
        [email]
    );

    return result.rows[0];
};

const createUser = async (name, email, hashedPassword, phoneNumber) => {
    const result = await pool.query(
        `INSERT INTO users (name, email, password, role, phone_number)
         VALUES ($1, $2, $3, 'warga', $4)
         RETURNING user_id, name, email, role, phone_number, created_at`,
        [name, email, hashedPassword, phoneNumber]
    );

    return result.rows[0];
};

module.exports = {
    findUserByEmail,
    createUser,
};
