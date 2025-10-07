import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { GoogleGenAI } from '@google/genai';
import { ChatMessage, ChatMessageDocument } from '../schemas/chat-message.schema';
import { User, UserDocument } from '../schemas/user.schema';

@Injectable()
export class ChatService {
    private readonly genAI: GoogleGenAI;

    constructor(
        @InjectModel(ChatMessage.name)
        private chatMessageModel: Model<ChatMessageDocument>,
        @InjectModel(User.name)
        private userModel: Model<UserDocument>,
    ) {
        this.genAI = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY!,
        });
    }

    async generateResponse(prompt: string, userId: string): Promise<string> {
        try {
            const model = this.genAI.models.generateContent({
                model: "gemini-2.5-flash",
                contents: [{ text: prompt }]
            });
            const { text } = await model;
            const response = text || 'No response from model.';

            // Save chat message to database
            await this.saveChatMessage(userId, prompt, response);

            return response;
        } catch (error) {
            console.error('Gemini API Error:', error);
            throw new InternalServerErrorException('Error contacting AI service.');
        }
    }

    async saveChatMessage(userId: string, prompt: string, response: string): Promise<ChatMessage> {
        const chatMessage = new this.chatMessageModel({
            userId,
            prompt,
            response,
        });
        return chatMessage.save();
    }

    async getChatHistory(userId: string): Promise<ChatMessage[]> {
        return this.chatMessageModel.find({ userId }).sort({ createdAt: 1 }).exec();
    }

    async clearChatHistory(userId: string): Promise<void> {
        await this.chatMessageModel.deleteMany({ userId });
    }
}
