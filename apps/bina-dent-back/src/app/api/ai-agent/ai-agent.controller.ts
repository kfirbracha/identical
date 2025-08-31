import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { AiAgentService } from './ai-agent.service';

@Controller('ai-agent')
export class AiAgentController {
  constructor(private readonly aiAgentService: AiAgentService) {}

  @Post('ask')
  async ask(@Body() body: { userId: string; question: string }) {
    const { userId, question } = body;
    return this.aiAgentService.answerQuestion(userId, question);
  }

  @Post('send-message')
  async sendMessage(
    @Body() body: { userId: string; message: string; sessionId?: string }
  ) {
    const { userId, message, sessionId } = body;
    return this.aiAgentService.sendMessage(userId, message, sessionId);
  }

  @Get('session/:userId')
  async getOrCreateSession(@Param('userId') userId: string) {
    return this.aiAgentService.getOrCreateChatSession(userId);
  }

  @Get('history/:userId/:sessionId')
  async getChatHistory(
    @Param('userId') userId: string,
    @Param('sessionId') sessionId: string
  ) {
    return this.aiAgentService.getChatHistory(userId, sessionId);
  }

  @Delete('session/:userId/:sessionId')
  async clearSession(
    @Param('userId') userId: string,
    @Param('sessionId') sessionId: string
  ) {
    await this.aiAgentService.clearChatSession(userId, sessionId);
    return { success: true };
  }
}
