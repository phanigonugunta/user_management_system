const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');

// Use the backend database module path
const db = require(path.join(__dirname, '..', 'backend', 'database'));

const app = express();

app.use(cors());
app.use(express.json());

const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'User Management API',
            version: '1.0.0',
            description: 'A simple Express User Management API',
        },
        servers: [
            {
                url: '/',
            },
        ],
    },
    apis: [],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Routes (same logic as backend/server.js)
app.get('/api/users', (req, res) => {
    const sql = 'SELECT * FROM users';
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: 'success', data: rows });
    });
});

app.get('/api/users/:id', (req, res) => {
    const sql = 'SELECT * FROM users WHERE id = ?';
    const params = [req.params.id];
    db.get(sql, params, (err, row) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        res.json({ message: 'success', data: row });
    });
});

app.post('/api/users', (req, res) => {
    const errors = [];
    if (!req.body.name) errors.push('No name specified');
    if (!req.body.email) errors.push('No email specified');
    if (errors.length) {
        res.status(400).json({ error: errors.join(',') });
        return;
    }
    const data = { name: req.body.name, email: req.body.email, role: req.body.role || 'user' };
    const sql = 'INSERT INTO users (name, email, role) VALUES (?,?,?)';
    const params = [data.name, data.email, data.role];
    db.run(sql, params, function (err, result) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: 'success', data: data, id: this.lastID });
    });
});

app.put('/api/users/:id', (req, res) => {
    const data = { name: req.body.name, email: req.body.email, role: req.body.role };
    const sql = `UPDATE users set \n           name = COALESCE(?,name), \n           email = COALESCE(?,email), \n           role = COALESCE(?,role) \n           WHERE id = ?`;
    const params = [data.name, data.email, data.role, req.params.id];
    db.run(sql, params, function (err, result) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: 'success', changes: this.changes });
    });
});

app.delete('/api/users/:id', (req, res) => {
    const sql = 'DELETE FROM users WHERE id = ?';
    const params = [req.params.id];
    db.run(sql, params, function (err, result) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: 'deleted', changes: this.changes });
    });
});

// For local testing: listen when run directly
if (require.main === module) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`API server listening on port ${port}`));
}

// Export a handler compatible with Vercel's Node runtime
module.exports = (req, res) => app(req, res);
module.exports.app = app;
