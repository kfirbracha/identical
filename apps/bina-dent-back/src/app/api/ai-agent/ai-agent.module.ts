import { Module } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { AiAgentController } from './ai-agent.controller';
import { AiAgentService } from './ai-agent.service';

@Module({
  controllers: [AiAgentController],
  providers: [AiAgentService, FirestoreService],
})
export class AiAgentModule {}
