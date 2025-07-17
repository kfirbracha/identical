import { Body, Controller, Post } from '@nestjs/common';
import { AiAgentService } from './ai-agent.service';

@Controller('ai-agent')
export class AiAgentController {
  constructor(private readonly aiAgentService: AiAgentService) {}

  @Post('ask')
  async ask(@Body() body: { userId: string; question: string }) {
    const { userId, question } = body;
    return this.aiAgentService.answerQuestion(userId, question);
  }
}
