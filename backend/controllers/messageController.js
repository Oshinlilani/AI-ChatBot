import axios from 'axios';
import Chat from '../models/Chat.js';
import User from '../models/User.js';
import imagekit from '../configs/imageKit.js';
import openai from '../configs/openai.js';

// TEXT-BASED AI CHAT
export const textMessageController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { chatId, prompt } = req.body;

        const chat = await Chat.findOne({ where: { id: chatId, userId } });
        if (!chat) return res.json({ success: false, message: 'Chat not found' });

        const messages = [...chat.messages];
        messages.push({ role: 'User', content: prompt, timestamp: Date.now(), isImage: false });

        const { choices } = await openai.chat.completions.create({
            model: 'gemini-2.0-flash',
            messages: [{ role: 'user', content: prompt }],
        });

        const reply = { ...choices[0].message, timestamp: Date.now(), isImage: false };
        res.json({ success: true, reply });

        messages.push(reply);
        await chat.update({ messages });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// IMAGE GENERATION
export const imageMessageController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { prompt, chatId, isPublished } = req.body;

        const chat = await Chat.findOne({ where: { id: chatId, userId } });
        if (!chat) return res.json({ success: false, message: 'Chat not found' });

        const messages = [...chat.messages];
        messages.push({ role: 'User', content: prompt, timestamp: Date.now(), isImage: false });

        const encodedPrompt = encodeURIComponent(prompt);
        const generatedImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/aichatbot/${Date.now()}.png?tr=w-800,h-800`;

        const aiImageResponse = await axios.get(generatedImageUrl, { responseType: 'arraybuffer' });
        const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data, 'binary').toString('base64')}`;

        const uploadResponse = await imagekit.upload({
            file: base64Image,
            fileName: `${Date.now()}.png`,
            folder: 'aichatbot',
        });

        const reply = {
            role: 'assistant',
            content: uploadResponse.url,
            timestamp: Date.now(),
            isImage: true,
            isPublished,
        };

        res.json({ success: true, reply });

        messages.push(reply);
        await chat.update({ messages });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
