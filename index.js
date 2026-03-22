require('dotenv').config();

const app = require('./app');
const { connectDB } = require('./utils/db');

const PORT = Number(process.env.PORT) || 3000;

const startServer = async () => {
    try {
        await connectDB();
        console.log('Connected to SQL Server successfully.');

        app.listen(PORT, () => {
            console.log(`Server is running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();
