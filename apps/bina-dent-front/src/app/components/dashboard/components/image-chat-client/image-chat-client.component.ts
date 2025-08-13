import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { firstValueFrom } from 'rxjs';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';

interface ImageMessage {
  images: string[];
  senderId: string;
  senderName: string;
  senderRole: 'user' | 'admin';
  creationDate: number;
}

interface ImageChat {
  id: string;
  userEmail: string;
  userName: string;
  userId: string;
  creationDate: number;
  messages: ImageMessage[];
  lastMessageDate: number;
}

interface ImagePreview {
  url: SafeResourceUrl;
  file: File;
  uploaded: boolean;
  uploadProgress: number;
}

@Component({
  selector: 'app-image-chat-client',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatProgressBarModule,
  ],
  templateUrl: './image-chat-client.component.html',
  styleUrl: './image-chat-client.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageChatClientComponent implements OnInit {
  private httpService = inject(HttpService);
  private authService = inject(AuthService);
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  private user = this.authService.user() as User;

  public imageChats = signal<ImageChat[]>([]);
  public selectedChat = signal<ImageChat | null>(null);
  public imagePreviews = signal<ImagePreview[]>([]);
  public isUploading = signal(false);
  public isLoading = signal(true);
  public maxImages = 20;

  ngOnInit() {
    this.loadUserImageChats();
  }

  async loadUserImageChats() {
    try {
      this.isLoading.set(true);
      const response = await firstValueFrom(
        this.httpService.post(httpRoutes.GET_IMAGE_CHATS, {
          userId: this.user.id,
        })
      );
      // Ensure we always have an array, even if the response is empty
      const chats = Array.isArray(response) ? response : [];
      this.imageChats.set(chats);
    } catch (error) {
      console.error('Error loading user image chats:', error);
      this.snackBar.open('Error loading your image chats', 'Close', {
        duration: 3000,
      });
      // Set empty array on error to show the empty state
      this.imageChats.set([]);
    } finally {
      this.isLoading.set(false);
      this.cdr.markForCheck();
    }
  }

  async selectChat(chat: ImageChat) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${httpRoutes.GET_IMAGE_CHAT}/${chat.id}`)
      );
      this.selectedChat.set(response as ImageChat);
    } catch (error) {
      console.error('Error loading chat details:', error);
      this.snackBar.open('Error loading chat details', 'Close', {
        duration: 3000,
      });
    }
  }

  createNewChat() {
    this.router.navigate(['/image-chat']);
  }

  onFileSelected(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const files = inputElement.files;

    if (!files) return;

    const currentImages = this.imagePreviews();
    const remainingSlots = this.maxImages - currentImages.length;
    const filesToAdd = Math.min(files.length, remainingSlots);

    if (filesToAdd <= 0) {
      this.snackBar.open(`Maximum ${this.maxImages} images allowed`, 'Close', {
        duration: 3000,
      });
      return;
    }

    for (let i = 0; i < filesToAdd; i++) {
      const file = files[i];

      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
        this.snackBar.open(
          'Only JPG, JPEG, and PNG files are allowed',
          'Close',
          {
            duration: 3000,
          }
        );
        continue;
      }

      if (file.size > 10 * 1024 * 1024) {
        this.snackBar.open('File size must be less than 10MB', 'Close', {
          duration: 3000,
        });
        continue;
      }

      this.handleFile(file);
    }

    inputElement.value = '';
  }

  private handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const imagePreview: ImagePreview = {
        url: this.sanitizer.bypassSecurityTrustResourceUrl(
          reader.result as string
        ),
        file,
        uploaded: false,
        uploadProgress: 0,
      };

      this.imagePreviews.update((prev) => [...prev, imagePreview]);
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  removeImage(index: number) {
    this.imagePreviews.update((prev) => prev.filter((_, i) => i !== index));
    this.cdr.markForCheck();
  }

  async sendImages() {
    const selectedChat = this.selectedChat();
    if (!selectedChat) return;

    if (this.imagePreviews().length === 0) {
      this.snackBar.open('Please select at least one image', 'Close', {
        duration: 3000,
      });
      return;
    }

    this.isUploading.set(true);
    this.cdr.markForCheck();

    try {
      const uploadedUrls = await this.uploadImages();

      const messageData = {
        chatId: selectedChat.id,
        images: uploadedUrls,
        senderId: this.user.id,
        senderName: this.user.name,
        senderRole: 'user' as const,
        creationDate: new Date().getTime(),
      };

      await firstValueFrom(
        this.httpService.post(httpRoutes.ADD_IMAGE_MESSAGE, messageData)
      );

      this.snackBar.open('Images sent successfully!', 'Close', {
        duration: 3000,
      });

      this.imagePreviews.set([]);

      // Reload the selected chat to show new message
      await this.selectChat(selectedChat);
    } catch (error) {
      console.error('Error sending images:', error);
      this.snackBar.open('Error sending images. Please try again.', 'Close', {
        duration: 3000,
      });
    } finally {
      this.isUploading.set(false);
      this.cdr.markForCheck();
    }
  }

  private async uploadImages(): Promise<string[]> {
    const images = this.imagePreviews();
    const uploadedUrls: string[] = [];

    for (let i = 0; i < images.length; i++) {
      const image = images[i];

      this.imagePreviews.update((prev) =>
        prev.map((img, index) =>
          index === i ? { ...img, uploadProgress: 10 } : img
        )
      );
      this.cdr.markForCheck();

      try {
        const formData = new FormData();
        formData.append('file', image.file);

        const response = await firstValueFrom(
          this.httpService.post(httpRoutes.UPLOAD_FILE, formData)
        );

        uploadedUrls.push((response as any).documentUrl);

        this.imagePreviews.update((prev) =>
          prev.map((img, index) =>
            index === i ? { ...img, uploadProgress: 100, uploaded: true } : img
          )
        );
        this.cdr.markForCheck();
      } catch (error) {
        console.error('Error uploading image:', error);
        throw error;
      }
    }

    return uploadedUrls;
  }

  formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleString('he-IL');
  }

  isUserMessage(message: ImageMessage): boolean {
    return message.senderRole === 'user';
  }

  getUnreadCount(chat: ImageChat): number {
    if (!chat.messages) return 0;
    // For now, just show admin messages as potentially unread
    // In a real implementation, you'd track read status
    return chat.messages.filter((msg) => msg.senderRole === 'admin').length;
  }
}
