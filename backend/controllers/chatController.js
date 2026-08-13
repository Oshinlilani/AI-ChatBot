import Chat from '../models/Chat.js';

// CREATE CHAT
export const createChat = async (req, res) => {
    try {
        await Chat.create({
            userId: req.user.id,
            messages: [],
            name: 'New Chat',
            userName: req.user.name,
        });
        res.json({ success: true, message: 'Chat created' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// GET CHATS
export const getChats = async (req, res) => {
    try {
        const chats = await Chat.findAll({
            where: { userId: req.user.id },
            order: [['updatedAt', 'DESC']],
        });
        res.json({ success: true, chats });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// DELETE CHAT
export const deleteChats = async (req, res) => {
    try {
        const { chatId } = req.body;
        await Chat.destroy({ where: { id: chatId, userId: req.user.id } });
        res.json({ success: true, message: 'Chat Deleted' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
