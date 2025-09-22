import axios from "axios";
import Chat from "../models/Chat.js";
import User from "../models/User.js";
import imagekit from "../configs/imageKit.js";
import openai from '../configs/openai.js'


//TEXT-BASED AI CHAT MESSAGE CONTROLLER
export const textMessageController = async (req, res) => {
    try {
        const userId = req.user._id

        // CHECK CREDITS
        // if(req.user.credits < 1){
        //     return res.json({success: false, message: "You don't have enough credits to use this features"})
        // }

        const { chatId, prompt } = req.body;

        const chat = await Chat.findOne({ userId, _id: chatId })
        chat.messages.push({ role: "User", content: prompt, timestamp: Date.now(), isImage: false })

        const { choices } = await openai.chat.completions.create({
            model: "gemini-2.0-flash",
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
        });

        const reply = {...choices[0].message,  timestamp: Date.now(), isImage: false }
        res.json({success: true, reply})

        chat.messages.push(reply)
        await chat.save()
        await User.updateOne({_id: userId})

    } catch (error) {
        res.json({success:false, message: error.message})
    }
}

// IMAGE GENERATION MESSAGE CONTROLLER
export const imageMessageController = async( req , res) => {
    try {
        const userId = req.user._id;

        
        // CHECK CREDITS
        // if(req.user.credits < 2){
        //     return res.json({success: false, message: "You don't have enough credits to use this features"})
        // }


        const {prompt, chatId, isPublished} = req.body
        //FIND CHAT
        const chat = await Chat.findOne({userId, _id: chatId})

        //PUSH USER MESSAGE
        chat.messages.push({ 
            role: "User", 
            content: prompt, 
            timestamp: Date.now(), 
            isImage: false 
        });

        //ENCODE THE PROMPT
        const encodedPrompt = encodeURIComponent(prompt)

        //CONSTRUCT IMAGEKIT AI GENERATION URL
        const generatedImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/
        ik-genimg-prompt-${encodedPrompt}/aichatbot/${Date.now()}.png?tr=w-800,h-800`;

        //TRIGGER GENERATION BY FETCHING FROM IMAGEKIT
        const aiImageResponse = await axios.get(generatedImageUrl, {responseType:"arraybuffer"})

        //CONVERT TO BASE64
        const base64Image = `data:image/png;base64, ${Buffer.from(aiImageResponse.data,"binary").toString('base64')}`;

        //UPLOAD TO IMAGEKIT MEDIA LIBRARY
        const uploadResponse = await imagekit.upload({
            file: base64Image,
            fileName: `${Date.now()}.png`,
            folder: "aichatbot"
        })

        const reply = {
            role: 'assistant',  
            content: uploadResponse.url,
            timestamp: Date.now(), 
            isImage: true,
            isPublished
        }

        res.json({success: true, reply})

        chat.messages.push(reply)
        await chat.save()

        await User.updateOne({_id: userId});

    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}