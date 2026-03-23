const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');

const register = async (req, res, next) => {
    try {
        const { name, email, password, role = 'user' } = req.body;

        if (!name || !email || !password) {
            const error = new Error('Name, email, and password are required.');
            error.statusCode = 400;
            throw error;
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const userId = await userModel.registerUser({
            name,
            email,
            passwordHash,
            role,
        });

        const profile = await userModel.getUserProfileById(userId);

        res.status(201).json({
            success: true,
            message: 'User registered successfully.',
            data: profile,
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            const error = new Error('Email and password are required.');
            error.statusCode = 400;
            throw error;
        }

        const user = await userModel.findUserByEmail(email);

        if (!user) {
            const error = new Error('Invalid email or password.');
            error.statusCode = 401;
            throw error;
        }

        const isPasswordMatched = await bcrypt.compare(password, user.passwordHash);

        if (!isPasswordMatched) {
            const error = new Error('Invalid email or password.');
            error.statusCode = 401;
            throw error;
        }

        if (!user.isActive) {
            const error = new Error('Your account has been locked.');
            error.statusCode = 403;
            throw error;
        }

        const token = jwt.sign(
            {
                userId: user.userId,
                email: user.email,
                role: user.role,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d',
            }
        );

        res.json({
            success: true,
            message: 'Login successful.',
            data: {
                token,
                user: {
                    userId: user.userId,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isActive: user.isActive,
                    isVerified: user.isVerified,
                },
            },
        });
    } catch (error) {
        next(error);
    }
};

const getMe = async (req, res, next) => {
    try {
        const profile = await userModel.getUserProfileById(req.user.userId);

        res.json({
            success: true,
            message: 'Current user profile fetched successfully.',
            data: profile,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getMe,
};
