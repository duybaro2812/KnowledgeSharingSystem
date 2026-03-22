const express = require('express');
const cors = require('cors');
const { getPool } = require('./utils/db');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.json({
        message: 'Knowledge Sharing System BackEnd is running.',
    });
});

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is healthy.',
    });
});

app.get('/api/db-test', async (req, res, next) => {
    try {
        const pool = getPool();
        const result = await pool.request().query(`
            SELECT
                DB_NAME() AS databaseName,
                @@SERVERNAME AS serverName,
                SYSDATETIME() AS currentTime
        `);

        res.json({
            success: true,
            message: 'Database connection successful.',
            data: result.recordset[0],
        });
    } catch (error) {
        next(error);
    }
});

app.use((error, req, res, next) => {
    res.status(500).json({
        success: false,
        message: error.message || 'Internal server error.',
    });
});

module.exports = app;
