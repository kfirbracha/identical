import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-message',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  templateUrl: './message.component.html',
  styleUrl: './message.component.scss',
})
export class MessageComponent {
  @Input() message?: {
    sender: string;
    content: string;
    image: string | null;
    imageType: string | null;
  };
}
