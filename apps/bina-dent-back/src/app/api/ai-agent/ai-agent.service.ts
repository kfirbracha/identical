import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { FirestoreService } from '../../shared/firestore.service';
// import { Configuration, OpenAIApi } from 'openai'; // Will be used for OpenAI integration

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface ChatSession {
  id?: string;
  userId: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

@Injectable()
export class AiAgentService {
  private openai: OpenAI;
  constructor(private readonly firestoreService: FirestoreService) {
    this.openai = new OpenAI({
      //   apiKey: process.env.OPENAI_API_KEY,
      apiKey:
        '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',
    });
  }

  /**
   * Format timestamp to Hebrew date string
   */
  private formatTimestampToHebrewDate(timestamp: number): string {
    return new Date(timestamp).toLocaleString('he-IL', {
      timeZone: 'Asia/Jerusalem',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  /**
   * Recursively format all timestamps in an object to Hebrew dates
   */
  private formatTimestampsInObject(obj: unknown): unknown {
    if (obj === null || obj === undefined) {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.formatTimestampsInObject(item));
    }

    if (typeof obj === 'object') {
      const formatted: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(obj)) {
        // Check if this looks like a timestamp field
        if (typeof value === 'number' && value > 1000000000000) {
          // This is likely a timestamp in milliseconds (after year 2001)
          // Check if it's a reasonable timestamp (not too far in the future)
          const currentTime = Date.now();
          const maxFutureTime = currentTime + 2 * 365 * 24 * 60 * 60 * 1000; // 2 years from now

          if (value <= maxFutureTime) {
            formatted[key] = this.formatTimestampToHebrewDate(value);
          } else {
            formatted[key] = value; // Keep as number if it's not a reasonable timestamp
          }
        } else {
          formatted[key] = this.formatTimestampsInObject(value);
        }
      }
      return formatted;
    }

    return obj;
  }

  async getOrCreateChatSession(userId: string): Promise<ChatSession> {
    // Try to get existing active chat session for user
    const existingSession = await this.firestoreService.getUserChatSession(
      userId
    );

    if (existingSession) {
      return existingSession;
    }

    // Create new session
    const id = userId === 'NhdhtbQGxyIoU2hny4uB' ? undefined : userId;
    const userData = await this.firestoreService.getUsers(id);
    // const ordersByStatus = await this.firestoreService.getOrdersByStatus(
    //   undefined,
    //   userId
    // );

    console.log('****userData****', userData);

    // Format user data and balance array with proper Hebrew dates
    const formattedUserData = this.formatTimestampsInObject(userData);
    const formattedBalanceArray = this.formatTimestampsInObject(
      userData.balanceArray
    );

    // Load system instructions from Firestore
    const systemInstructions =
      await this.firestoreService.getSystemInstructions();

    // Create system message with user context
    const systemMessage: ChatMessage = {
      role: 'system',
      content: `אתה איש שירות לקוחות של חברת identical, עלייך לספק ללקוח מידע על ההזמנות והתשלומים שלו בצורה מדוייקת וללא מחשבה מיותרת או הרחבה מיותרת.
מידע על המשתמש: ${JSON.stringify(formattedUserData, null, 2)}
מידע על הטענות ותשלומים של המשתמש: ${JSON.stringify(
        formattedBalanceArray,
        null,
        2
      )}
מידע על ההזמנות: ${[]}
${
  systemInstructions
    ? `\n\nהנחיות כלליות לשימוש במערכת:\n${systemInstructions}`
    : ''
}

ענה תמיד בעברית בלבד. השתמש רק במידע שסופק לעיל. כל התאריכים כבר מעוצבים בפורמט עברי קריא. 
במידה והשאלה שנשאלה היא שאלה כללית כוון את הלקוח על מה ללחוץ באתר 
`,
      timestamp: Date.now(),
    };

    const newSession: ChatSession = {
      userId,
      messages: [systemMessage],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const sessionId = await this.firestoreService.createChatSession(newSession);
    return { ...newSession, id: sessionId };
  }

  async sendMessage(
    userId: string,
    message: string,
    sessionId?: string
  ): Promise<{ answer: string; sessionId: string }> {
    let session: ChatSession;
    console.log('sessionId', sessionId);
    if (sessionId) {
      const existingSession = await this.firestoreService.getChatSession(
        sessionId
      );
      if (!existingSession || existingSession.userId !== userId) {
        throw new Error('Invalid session');
      }
      session = existingSession;
    } else {
      session = await this.getOrCreateChatSession(userId);
    }

    // Add user message to session
    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: Date.now(),
    };

    session.messages.push(userMessage);

    console.log('session.messages', session.messages);
    // Prepare messages for OpenAI (limit to last 10 messages + system message)
    const systemMessage = session.messages[0]; // First message is always system context
    const recentMessages = session.messages.slice(-9); // Last 9 messages
    const messagesForAI = [systemMessage, ...recentMessages];

    const openaiMessages = messagesForAI.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    console.log('openaiMessages', openaiMessages);
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: openaiMessages,
    });

    const assistantMessage: ChatMessage = {
      role: 'assistant',
      content: response.choices[0].message.content || 'לא ניתן לענות על השאלה',
      timestamp: Date.now(),
    };

    session.messages.push(assistantMessage);
    session.updatedAt = Date.now();

    // Update session in database
    if (session.id) {
      await this.firestoreService.updateChatSession(session.id, session);
    }

    return {
      answer: assistantMessage.content,
      sessionId: session.id || '',
    };
  }

  async getChatHistory(
    userId: string,
    sessionId: string
  ): Promise<ChatMessage[]> {
    const session = await this.firestoreService.getChatSession(sessionId);
    if (!session || session.userId !== userId) {
      throw new Error('Invalid session');
    }

    // Return all messages except system message
    return session.messages.filter((msg) => msg.role !== 'system');
  }

  async clearChatSession(userId: string, sessionId: string): Promise<void> {
    const session = await this.firestoreService.getChatSession(sessionId);
    if (!session || session.userId !== userId) {
      throw new Error('Invalid session');
    }

    await this.firestoreService.deleteChatSession(sessionId);
  }

  // Keep the old method for backward compatibility
  async answerQuestion(
    userId: string,
    question: string
  ): Promise<{ answer: string }> {
    const result = await this.sendMessage(userId, question);
    return { answer: result.answer };
  }
}
