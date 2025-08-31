import { Injectable, inject, signal } from '@angular/core';
import { User } from '@bina-dent-workspace';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { AiAgentService } from '../ai-agent/ai-agent.service';
import { AuthService } from '../auth/auth.service';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface ChatState {
  isOpen: boolean;
  messages: ChatMessage[];
  isLoading: boolean;
  sessionId: string | null;
  hasNewMessage: boolean;
}

@Injectable({ providedIn: 'root' })
export class FloatingChatService {
  private aiAgentService = inject(AiAgentService);
  private authService = inject(AuthService);

  private stateSubject = new BehaviorSubject<ChatState>({
    isOpen: false,
    messages: [],
    isLoading: false,
    sessionId: null,
    hasNewMessage: false,
  });

  public state$ = this.stateSubject.asObservable();
  public state = signal(this.stateSubject.value);

  constructor() {
    // Initialize session when user is available
    const user = this.authService.user();
    if (user && typeof user !== 'string') {
      this.initializeSession(user);
    }

    // Keep signal in sync with BehaviorSubject
    this.stateSubject.subscribe((value) => this.state.set(value));
  }

  private async initializeSession(user: User): Promise<void> {
    try {
      const sessionResponse = await firstValueFrom(
        this.aiAgentService.getOrCreateSession(user.id)
      );

      if (sessionResponse?.id) {
        this.updateState({ sessionId: sessionResponse.id });
        await this.loadChatHistory(user.id, sessionResponse.id);
      }
    } catch (error) {
      console.error('Error initializing chat session:', error);
    }
  }

  private async loadChatHistory(
    userId: string,
    sessionId: string
  ): Promise<void> {
    try {
      const history = await firstValueFrom(
        this.aiAgentService.getChatHistory(userId, sessionId)
      );

      const messages: ChatMessage[] = history.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        text: msg.content,
        timestamp: msg.timestamp,
      }));

      this.updateState({ messages });
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  }

  public toggleChat(): void {
    const currentState = this.stateSubject.value;
    console.log(
      'FloatingChatService toggleChat called, current state:',
      currentState
    );
    this.updateState({
      isOpen: !currentState.isOpen,
      hasNewMessage: currentState.isOpen ? false : currentState.hasNewMessage,
    });
    console.log('FloatingChatService after update:', this.stateSubject.value);
  }

  public openChat(): void {
    this.updateState({ isOpen: true, hasNewMessage: false });
  }

  public closeChat(): void {
    this.updateState({ isOpen: false });
  }

  public async sendMessage(message: string): Promise<void> {
    const user = this.authService.user() as User | '';
    if (!user || typeof user === 'string') {
      throw new Error('User must be authenticated to send messages.');
    }

    const currentState = this.stateSubject.value;
    const userMessage: ChatMessage = {
      role: 'user',
      text: message,
      timestamp: Date.now(),
    };

    // Add user message immediately
    this.updateState({
      messages: [...currentState.messages, userMessage],
      isLoading: true,
    });

    try {
      const response = await firstValueFrom(
        this.aiAgentService.sendMessage(
          user.id,
          message,
          currentState.sessionId || undefined
        )
      );

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        text: response.answer,
        timestamp: Date.now(),
      };

      this.updateState({
        messages: [...this.stateSubject.value.messages, assistantMessage],
        isLoading: false,
        sessionId: response.sessionId,
        hasNewMessage: !currentState.isOpen,
      });
    } catch (error) {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        text: 'An error occurred. Please try again later.',
        timestamp: Date.now(),
      };

      this.updateState({
        messages: [...this.stateSubject.value.messages, errorMessage],
        isLoading: false,
        hasNewMessage: !currentState.isOpen,
      });
    }
  }

  public async clearChat(): Promise<void> {
    const user = this.authService.user() as User | '';
    const currentState = this.stateSubject.value;

    if (!user || typeof user === 'string' || !currentState.sessionId) {
      return;
    }

    try {
      await firstValueFrom(
        this.aiAgentService.clearSession(user.id, currentState.sessionId)
      );

      this.updateState({
        messages: [],
        sessionId: null,
      });

      // Initialize new session
      await this.initializeSession(user);
    } catch (error) {
      console.error('Error clearing chat:', error);
    }
  }

  private updateState(updates: Partial<ChatState>): void {
    const currentState = this.stateSubject.value;
    this.stateSubject.next({ ...currentState, ...updates });
  }

  public markAsRead(): void {
    this.updateState({ hasNewMessage: false });
  }
}
