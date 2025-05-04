import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { User } from '@bina-dent-workspace';
import { firstValueFrom } from 'rxjs';
import { httpRoutes } from '../../../../../shared/http/http.routes';
import { HttpService } from '../../../../../shared/http/http.service';
import { AuthService } from '../../../../../shared/services/auth/auth.service';

@Component({
  selector: 'app-load-balance',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './load-balance.component.html',
  styleUrl: './load-balance.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadBalanceComponent {
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);
  private httpService = inject(HttpService);
  private authService = inject(AuthService);
  private user = this.authService.user() as User;
  private file?: File;
  filePreview?: SafeResourceUrl;
  isPdfFile = false;
  isImageFile = false;
  onFileSelected(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const files = inputElement.files;
    if (files?.[0]) {
      this.handleFile(files[0]);
    }
  }
  handleFile(file: File) {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      this.filePreview = this.sanitizer.bypassSecurityTrustResourceUrl(
        reader.result as string
      );
      const fileType = file.type;
      this.isImageFile = fileType.startsWith('image');
      this.isPdfFile = fileType === 'application/pdf';
      const fileRef = new File(
        [file],
        `${(this.authService.user() as User).name}-${new Date().toUTCString()}`,
        {
          type: file.type,
        }
      );
      this.file = fileRef;
      this.cdr.markForCheck();
    };
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer!.dropEffect = 'copy';
    (event.target as HTMLElement)?.classList.add('drag-over');
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    (event.target as HTMLElement).classList.remove('drag-over');
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    (event.target as HTMLElement).classList.remove('drag-over');

    const files = event.dataTransfer!.files;
    if (files[0] && files[0].type.includes('image' || 'pdf')) {
      this.handleFile(files[0]);
    }
  }

  async addUserBalance() {
    try {
      if (this.file) {
        const formData = new FormData();
        formData.append('file', this.file);
        formData.append('userId', this.user.id);
        const documentUrl = await firstValueFrom(
          this.httpService.post(httpRoutes.UPLOAD_NEW_PAYMENT, formData)
        ).then((res: any) => res.documentUrl);
        this.sendFormDataToServer(documentUrl);
      }
    } catch (error) {
      throw new Error(error as any);
    }
  }

  sendFormDataToServer(documentUrl?: string) {
    this.httpService
      .post(httpRoutes.ADD_USER_BALANCE, {
        id: (this.authService.user() as User).id,
        data: {
          documentUrl,
          date: Date.now(),
        },
      })
      .subscribe((res) => {
        console.log({ res });
      });
  }
}
