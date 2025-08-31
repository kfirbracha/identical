import { animate, style, transition, trigger } from '@angular/animations';
import { CommonModule } from '@angular/common';
import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  ChatMessage,
  FloatingChatService,
} from '../../shared/services/floating-chat/floating-chat.service';

@Component({
  selector: 'app-floating-chat',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './floating-chat.component.html',
  styleUrl: './floating-chat.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('slideInOut', [
      transition(':enter', [
        style({ transform: 'translateY(100%)', opacity: 0 }),
        animate(
          '300ms ease-in-out',
          style({ transform: 'translateY(0%)', opacity: 1 })
        ),
      ]),
      transition(':leave', [
        animate(
          '300ms ease-in-out',
          style({ transform: 'translateY(100%)', opacity: 0 })
        ),
      ]),
    ]),
  ],
})
export class FloatingChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  @ViewChild('messageTextarea')
  private messageTextarea!: ElementRef<HTMLTextAreaElement>;

  private floatingChatService = inject(FloatingChatService);
  private shouldScrollToBottom = false;

  public chatState = this.floatingChatService.state;
  public inputControl = new FormControl('', { nonNullable: true });

  ngOnInit(): void {
    // Auto-scroll to bottom when new messages arrive
    this.floatingChatService.state$.subscribe((state) => {
      if (state.messages.length > 0) {
        this.shouldScrollToBottom = true;
      }
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        const element = this.messagesContainer.nativeElement;
        element.scrollTop = element.scrollHeight;
      }
    } catch (err) {
      console.warn('Could not scroll to bottom:', err);
    }
  }

  public toggleChat(): void {
    console.log('Toggle chat clicked, current state:', this.chatState());
    this.floatingChatService.toggleChat();
    console.log('After toggle, new state:', this.chatState());
    if (this.chatState().isOpen) {
      this.floatingChatService.markAsRead();
      this.shouldScrollToBottom = true;
    }
  }

  public async sendMessage(): Promise<void> {
    const message = this.inputControl.value.trim();
    if (!message || this.chatState().isLoading) return;

    this.inputControl.setValue('');
    this.shouldScrollToBottom = true;

    // Reset textarea height after sending message
    if (this.messageTextarea) {
      const textarea = this.messageTextarea.nativeElement;
      textarea.style.height = 'auto';
      textarea.style.overflowY = 'hidden';
    }

    try {
      await this.floatingChatService.sendMessage(message);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  }

  public async clearChat(): Promise<void> {
    try {
      await this.floatingChatService.clearChat();
    } catch (error) {
      console.error('Error clearing chat:', error);
    }
  }

  public onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  public onTextareaInput(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    this.autoExpandTextarea(textarea);
  }

  private autoExpandTextarea(textarea: HTMLTextAreaElement): void {
    // Reset height to auto to get the correct scrollHeight
    textarea.style.height = 'auto';

    // Calculate the new height based on content
    const maxHeight = 120; // Maximum height in pixels (about 5 lines)
    const minHeight = 40; // Minimum height for one line

    let newHeight = Math.max(minHeight, textarea.scrollHeight);
    newHeight = Math.min(maxHeight, newHeight);

    textarea.style.height = newHeight + 'px';

    // Show/hide scrollbar based on content
    if (textarea.scrollHeight > maxHeight) {
      textarea.style.overflowY = 'auto';
    } else {
      textarea.style.overflowY = 'hidden';
    }
  }

  public trackMessage(index: number, message: ChatMessage): string {
    return `${message.timestamp}_${message.role}`;
  }
}
