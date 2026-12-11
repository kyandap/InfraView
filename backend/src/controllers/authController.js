const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const authModel = require('../models/authModel');

const register = async (req, res) => {
    try {
        const { name, email, password, phone_number } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Name, email, and password are required',
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                status: 'error',
                message: 'Password must be at least 8 characters',
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await authModel.findUserByEmail(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                status: 'error',
                message: 'Email is already registered',
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await authModel.createUser(
            name.trim(),
            normalizedEmail,
            hashedPassword,
            phone_number || null
        );

        res.status(201).json({
            status: 'success',
            message: 'Registration successful',
            data: newUser,
        });
    } catch (error) {
        console.error('Register error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Registration failed',
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Email and password are required',
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await authModel.findUserByEmail(normalizedEmail);

        if (!user) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password',
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password',
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                role: user.role,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d',
            }
        );

        res.status(200).json({
            status: 'success',
            message: 'Login successful',
            data: {
                token,
                user: {
                    user_id: user.user_id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
            },
        });
    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            status: 'error',
            message: 'Login failed',
        });
    }
};

module.exports = {
    register,
    login,
};
