import { Body, Controller, Post, Get, Delete, Request, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatDto } from './dto/chat.dto';
import { CookieJwtGuard } from '../auth/guards/cookie-jwt.guard';

@Controller('chat')
export class ChatController {
    constructor(private readonly chatService: ChatService) { }

    @UseGuards(CookieJwtGuard)
    @Post()
    async chat(@Body() body: ChatDto, @Request() req) {
        const userId = req?.user?.id || 'public';
        const reply = await this.chatService.generateResponse(body.prompt, userId);
        return { reply };
    }

    @UseGuards(CookieJwtGuard)
    @Get('history')
    async getChatHistory(@Request() req) {
        const userId = req?.user?.id || 'public';
        const history = await this.chatService.getChatHistory(userId);
        return { history };
    }

    @UseGuards(CookieJwtGuard)
    @Delete('history')
    async clearChatHistory(@Request() req) {
        const userId = req?.user?.id || 'public';
        await this.chatService.clearChatHistory(userId);
        return { message: 'Chat history cleared successfully' };
    }
}
