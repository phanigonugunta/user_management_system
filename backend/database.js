const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const os = require('os');

// Paths
const bundledDb = path.resolve(__dirname, 'users.db');
let dbPath = process.env.DB_FILE || bundledDb;

// Detect serverless/production environment
const isServerless = !!process.env.VERCEL || process.env.NODE_ENV === 'production';
if (isServerless) {
    const tmpDb = process.env.DB_FILE || path.join(os.tmpdir(), 'users.db');
    try {
        if (!fs.existsSync(tmpDb)) {
            if (fs.existsSync(bundledDb)) {
                fs.copyFileSync(bundledDb, tmpDb);
                console.log(`Copied bundled DB to writable path: ${tmpDb}`);
            } else {
                // Ensure the file exists so sqlite can open it
                fs.closeSync(fs.openSync(tmpDb, 'w'));
                console.log(`Created empty DB file at: ${tmpDb}`);
            }
        }
        dbPath = tmpDb;
    } catch (err) {
        console.error('Error preparing writable DB file:', err.message);
        dbPath = bundledDb;
    }
}

// Create a database connection
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database at', dbPath);

        // Initialize table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            role TEXT DEFAULT 'user'
        )`, (err) => {
            if (err) {
                console.error('Error creating table: ' + err.message);
            } else {
                console.log('Users table ready.');
            }
        });
    }
});

module.exports = db;
