import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
  WritableSignal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { firstValueFrom } from 'rxjs';
import { AiAgentService } from '../../../../shared/services/ai-agent/ai-agent.service';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

@Component({
  selector: 'app-ai-agent-chat',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './ai-agent-chat.component.html',
  styleUrl: './ai-agent-chat.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiAgentChatComponent implements OnInit {
  private aiAgentService = inject(AiAgentService);

  public messages: WritableSignal<ChatMessage[]> = signal([]);
  public inputControl = new FormControl('', { nonNullable: true });
  public isLoading = signal(false);

  ngOnInit(): void {}

  public async send(): Promise<void> {
    const question = this.inputControl.value.trim();
    if (!question || this.isLoading()) return;

    this.messages.update((prev) => [
      ...prev,
      { role: 'user', text: question, timestamp: Date.now() },
    ]);
    this.inputControl.setValue('');
    this.isLoading.set(true);

    try {
      const response = await firstValueFrom(this.aiAgentService.ask(question));
      const answerText = response?.answer ?? 'No response';
      this.messages.update((prev) => [
        ...prev,
        { role: 'assistant', text: answerText, timestamp: Date.now() },
      ]);
    } catch (error) {
      this.messages.update((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'An error occurred. Please try again later.',
          timestamp: Date.now(),
        },
      ]);
    } finally {
      this.isLoading.set(false);
    }
  }
}
