import { Injectable, inject } from '@angular/core';
import { User } from '@bina-dent-workspace';
import { Observable } from 'rxjs';
import { httpRoutes } from '../../http/http.routes';
import { HttpService } from '../../http/http.service';
import { AuthService } from '../auth/auth.service';

export interface AiAgentResponse {
  answer: string;
}

export interface SendMessageResponse {
  answer: string;
  sessionId: string;
}

export interface ChatSession {
  id?: string;
  userId: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

@Injectable({ providedIn: 'root' })
export class AiAgentService {
  private httpService = inject(HttpService);
  private authService = inject(AuthService);

  public ask(question: string): Observable<AiAgentResponse> {
    const user = this.authService.user() as User | '';
    if (!user || typeof user === 'string') {
      throw new Error('User must be authenticated to ask the AI agent.');
    }

    return this.httpService.post(httpRoutes.AI_AGENT_ASK, {
      userId: user.id,
      question,
    });
  }

  public sendMessage(
    userId: string,
    message: string,
    sessionId?: string
  ): Observable<SendMessageResponse> {
    return this.httpService.post(httpRoutes.AI_AGENT_SEND_MESSAGE, {
      userId,
      message,
      sessionId,
    });
  }

  public getOrCreateSession(userId: string): Observable<ChatSession> {
    return this.httpService.get(
      `${httpRoutes.AI_AGENT_GET_OR_CREATE_SESSION}/${userId}`
    );
  }

  public getChatHistory(
    userId: string,
    sessionId: string
  ): Observable<ChatMessage[]> {
    return this.httpService.get(
      `${httpRoutes.AI_AGENT_GET_CHAT_HISTORY}/${userId}/${sessionId}`
    );
  }

  public clearSession(
    userId: string,
    sessionId: string
  ): Observable<{ success: boolean }> {
    console.log('clearSession', userId, sessionId);
    return this.httpService.delete(
      `${httpRoutes.AI_AGENT_GET_OR_CREATE_SESSION}/${userId}/${sessionId}`
    );
  }
}
