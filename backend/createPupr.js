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
        const email = 'pupr@gmail.com';
        const name = 'Admin PUPR';

        const existing = await pool.query(
            'SELECT user_id FROM users WHERE email = $1',
            [email]
        );

        if (existing.rows.length > 0) {
            console.log('Akun PUPR sudah terdaftar.');
            return;
        }

        const password = await ask('Masukkan password PUPR: ');

        if (password.length < 8) {
            console.log('Password minimal 8 karakter.');
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            `INSERT INTO users (name, email, password, role)
             VALUES ($1, $2, $3, $4)`,
            [name, email, hashedPassword, 'pupr']
        );

        console.log('Akun PUPR berhasil dibuat!');
        console.log('Email:', email);
        console.log('Role: pupr');
    } catch (error) {
        console.error('Gagal membuat akun:', error.message);
    } finally {
        rl.close();
        await pool.end();
    }
}

main();