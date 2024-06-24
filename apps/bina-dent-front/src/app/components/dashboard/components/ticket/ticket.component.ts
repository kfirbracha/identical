import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatAccordion, MatExpansionModule } from '@angular/material/expansion';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Order, User } from '@bina-dent-workspace';
import { firstValueFrom } from 'rxjs';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { MessageComponent } from './message/message.component';
interface Ticket extends Order {
  ticket: string;
}
@Component({
  selector: 'app-ticket',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatExpansionModule,
    MatAccordion,
    ReactiveFormsModule,
    MatInputModule,
    MatButtonModule,
    MatIcon,
    MatListModule,
    MessageComponent,
  ],
  templateUrl: './ticket.component.html',
  styleUrl: './ticket.component.scss',
})
export class TicketComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private httpService = inject(HttpService);
  public order = signal<Ticket | null>(null);
  private sanitizer = inject(DomSanitizer);
  isImageFile = false;
  isPdfFile = false;
  private file?: File;
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);
  private user = this.authService.user() as User;
  messageContent = '';
  filePreview?: SafeResourceUrl;
  ngOnInit(): void {
    console.log(this.route.snapshot.params);
    this.httpService
      .post<null, Order>(
        httpRoutes.ORDERS + '/order/' + this.route.snapshot.params['id']
      )
      .subscribe((res: Order) => {
        this.order.set({ ...res, ticket: '#' + res.order });
        console.log({ order: this.order });
      });
  }

  async sendMessage() {
    console.log('sendMessage');
    if (this.file) {
      const formData = new FormData();
      formData.append('file', this.file);
      await firstValueFrom(
        this.httpService.post(httpRoutes.UPLOAD_FILE, formData)
      ).then((res: any) => {
        console.log((res as any).documentUrl);
      });
    }
  }

  onFileSelected(event: Event) {
    console.log(event);
    const inputElement = event.target as HTMLInputElement;
    const file = inputElement.files;
    if (file?.[0]) {
      this.handleFile(file[0]);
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
      this.file = file;
      this.cdr.markForCheck();
    };
  }

  sendFormDataToServer(documentUrl?: string) {
    console.log('sendFormDataToServer');
    console.log(documentUrl);
    console.log(this.order());
    this.httpService
      .post(httpRoutes.CREATE_USER, {
        image: documentUrl,
        body: this.messageContent,
        author: this.user.id,
        imageType: this.file?.type,
      })
      .subscribe((res: any) => {
        console.log(res);
      });
  }
}
