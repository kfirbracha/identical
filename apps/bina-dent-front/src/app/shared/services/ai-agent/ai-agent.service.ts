import { Injectable, inject } from '@angular/core';
import { User } from '@bina-dent-workspace';
import { Observable } from 'rxjs';
import { httpRoutes } from '../../http/http.routes';
import { HttpService } from '../../http/http.service';
import { AuthService } from '../auth/auth.service';

export interface AiAgentResponse {
  answer: string;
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
}
