const { getPool, sql } = require('../utils/db');

const registerUser = async ({ name, email, passwordHash, role }) => {
    const pool = getPool();

    const result = await pool
        .request()
        .input('name', sql.NVarChar(100), name)
        .input('email', sql.NVarChar(150), email)
        .input('passwordHash', sql.NVarChar(255), passwordHash)
        .input('role', sql.NVarChar(20), role)
        .execute('dbo.usp_RegisterUser');

    return result.recordset[0].userId;
};

const findUserByEmail = async (email) => {
    const pool = getPool();

    const result = await pool
        .request()
        .input('email', sql.NVarChar(150), email)
        .query(`
            SELECT
                userId,
                name,
                email,
                passwordHash,
                role,
                isActive,
                isVerified,
                createdAt,
                updatedAt
            FROM dbo.Users
            WHERE email = @email
        `);

    return result.recordset[0] || null;
};

const getUserProfileById = async (userId) => {
    const pool = getPool();

    const result = await pool
        .request()
        .input('userId', sql.Int, userId)
        .execute('dbo.usp_GetUserProfile');

    return result.recordset[0] || null;
};

module.exports = {
    registerUser,
    findUserByEmail,
    getUserProfileById,
};
