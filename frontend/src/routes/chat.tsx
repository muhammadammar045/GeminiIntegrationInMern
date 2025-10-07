import { ChatPage } from '@/pages/ChatPage';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/chat')({
    component: () => (
        <ProtectedRoute>
            <ChatPage />
        </ProtectedRoute>
    ),
});

