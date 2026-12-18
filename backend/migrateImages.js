const { v2: cloudinary } = require('cloudinary');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

console.log(
    'DATABASE_URL tersedia:',
    Boolean(process.env.DATABASE_URL)
);

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

console.log('Cloudinary config:', {
    cloud_name: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
    api_key: Boolean(process.env.CLOUDINARY_API_KEY),
    api_secret: Boolean(process.env.CLOUDINARY_API_SECRET),
});

const pool = require('./src/config/db.js');

const uploadDir = path.join(__dirname, 'uploads');

async function migrateImages() {
    const tables = ['progress_media', 'report_media'];

    try {
        for (const table of tables) {
            const result = await pool.query(
                `SELECT ctid, media_url FROM ${table}
                 WHERE media_url LIKE '%/uploads/%'`
            );

            for (const row of result.rows) {
                const filename = path.basename(
                    new URL(row.media_url).pathname
                );

                const filePath = path.join(uploadDir, filename);

                if (!fs.existsSync(filePath)) {
                    console.log(`File tidak ditemukan: ${filename}`);
                    continue;
                }

                console.log(`Mengunggah: ${filename}`);

                const uploaded = await cloudinary.uploader.upload(filePath, {
                    folder: 'infraview',
                    resource_type: 'auto',
                });

                await pool.query(
                    `UPDATE ${table}
                     SET media_url = $1
                     WHERE ctid = $2::tid`,
                    [uploaded.secure_url, row.ctid]
                );

                console.log(`Berhasil: ${filename}`);
            }
        }

        console.log('Migrasi gambar selesai!');
    } catch (error) {
        console.error('Migrasi gagal:', error);
    } finally {
        await pool.end();
    }
}

migrateImages();
