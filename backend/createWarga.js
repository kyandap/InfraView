const bcrypt = require('bcrypt');
const readline = require('readline');
const pool = require('./src/config/db');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const ask = (question) =>
    new Promise((resolve) => rl.question(question, resolve));

async function main() {
    try {
        const email = 'warga@gmail.com';
        const name = 'Demo Warga';

        const existing = await pool.query(
            'SELECT user_id, role FROM users WHERE email = $1',
            [email]
        );

        if (existing.rows.length === 0) {
            console.log('Akun tidak ditemukan.');
            return;
        }

        if (existing.rows[0].role !== 'warga') {
            console.log('Email ini bukan akun Warga. Update dibatalkan.');
            return;
        }

        const password = await ask('Masukkan password baru Warga: ');

        if (password.length < 8) {
            console.log('Password minimal 8 karakter.');
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            `UPDATE users
             SET name = $1, password = $2, updated_at = CURRENT_TIMESTAMP
             WHERE email = $3 AND role = 'warga'`,
            [name, hashedPassword, email]
        );

        console.log('Akun demo Warga berhasil diperbarui!');
        console.log('Email:', email);
        console.log('Role: warga');
    } catch (error) {
        console.error('Gagal memperbarui akun:', error.message);
    } finally {
        rl.close();
        await pool.end();
    }
}

main();