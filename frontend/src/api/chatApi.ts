import { axiosClient } from '../lib/axiosClient';

export interface ChatMessage {
  id: string;
  prompt: string;
  response: string;
  createdAt: string;
}

export const sendPrompt = async (prompt: string): Promise<string> => {
    const res = await axiosClient.post('/chat', { prompt });
    return res.data.reply;
};

export const getChatHistory = async (): Promise<ChatMessage[]> => {
    const res = await axiosClient.get('/chat/history');
    return res.data.history;
};

export const clearChatHistory = async (): Promise<void> => {
    await axiosClient.delete('/chat/history');
};
