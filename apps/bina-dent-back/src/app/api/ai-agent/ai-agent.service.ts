import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { FirestoreService } from '../../shared/firestore.service';
// import { Configuration, OpenAIApi } from 'openai'; // Will be used for OpenAI integration

@Injectable()
export class AiAgentService {
  private openai: OpenAI;
  constructor(private readonly firestoreService: FirestoreService) {
    this.openai = new OpenAI({
      //   apiKey: process.env.OPENAI_API_KEY,
      apiKey: '',
    });
  }

  async answerQuestion(
    userId: string,
    question: string
  ): Promise<{ answer: string }> {
    const id = userId === 'NhdhtbQGxyIoU2hny4uB' ? undefined : userId;
    // Fetch user data from Firestore
    const userData = await this.firestoreService.getUsers(id);
    const ordersByStatus = await this.firestoreService.getOrdersByStatus(
      undefined,
      userId
    );
    // Prepare context for OpenAI
    const context = `מידע על המשתמש: ${JSON.stringify(userData, null, 2)}
מידע על ההזמנות: ${JSON.stringify(ordersByStatus, null, 2)}`;
    // TODO: In the future, add global/company context here

    // Prepare the prompt for OpenAI
    const prompt = `ענה על השאלה הבאה בעברית בלבד, תוך שימוש אך ורק במידע הבא:
${context}

שאלה: ${question}
תשובה:`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
    });

    return {
      answer: response.choices[0].message.content || 'לא ניתן לענות על השאלה',
    };
  }
}
