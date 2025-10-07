import { useMutation } from '@tanstack/react-query';
import { sendPrompt } from '../api/chatApi';

export const useChat = () => {
    return useMutation({
        mutationFn: (prompt: string) => sendPrompt(prompt),
    });
};
