import User from '../models/User.js';
import Chat from '../models/Chat.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import sequelize from '../configs/db.js';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// REGISTER USER
export const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const userExist = await User.findOne({ where: { email } });
        if (userExist) {
            return res.json({ success: false, message: 'User already exist' });
        }
        const user = await User.create({ name, email, password });
        const token = generateToken(user.id);
        res.json({ success: true, token });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// LOGIN USER
export const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ where: { email } });
        if (user) {
            const isMatch = await bcrypt.compare(password, user.password);
            if (isMatch) {
                const token = generateToken(user.id);
                return res.json({ success: true, token });
            }
        }
        res.json({ success: false, message: 'Invalid email or password' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// GET USER DATA
export const getUser = async (req, res) => {
    try {
        res.json({ success: true, user: req.user });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// GET PUBLISHED IMAGES — query JSONB messages array
export const getPublishedImages = async (req, res) => {
    try {
        const [rows] = await sequelize.query(`
            SELECT
                msg->>'content' AS "imageUrl",
                c."userName"
            FROM chats c,
                 jsonb_array_elements(c.messages) AS msg
            WHERE (msg->>'isImage')::boolean = true
              AND (msg->>'isPublished')::boolean = true
            ORDER BY c."createdAt" DESC
        `);
        res.json({ success: true, images: rows });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
