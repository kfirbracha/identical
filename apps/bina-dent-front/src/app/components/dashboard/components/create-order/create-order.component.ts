import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { OrderPaymentStatus, OrderStatus, User } from '@bina-dent-workspace';
import { finalize } from 'rxjs';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';

interface FormField {
  type: string;
  id: string;
  name: string;
  placeholder: string;
  options?: { value: string; label: string }[];
}

@Component({
  selector: 'app-create-order',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatOptionModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    RouterModule,
  ],
  templateUrl: './create-order.component.html',
  styleUrl: './create-order.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateOrderComponent implements OnInit {
  private fb = inject(FormBuilder);
  private http = inject(HttpService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  private sanitizer = inject(DomSanitizer);
  private router = inject(Router);
  private user = this.authService.user() as User;

  filePreview?: SafeResourceUrl;
  isPdfFile = false;
  isImageFile = false;

  rejectionNote?: string;
  form?: FormGroup;
  formFields!: FormField[];
  disabled = false;
  ngOnInit(): void {
    if (Object.keys(this.route.snapshot.queryParams).length) {
      if (
        this.user?.id !== this.route.snapshot.queryParams['userId'] &&
        this.user?.role !== 'admin'
      ) {
        this.router.navigate(['auth']);
      }
      if (this.route.snapshot.queryParams['rejectionNote']) {
        this.rejectionNote = this.route.snapshot.queryParams['rejectionNote'];
      }
    }
    this.http.post(httpRoutes.FORM_FIELDS).subscribe((res) => {
      this.formFields = res as FormField[];

      this.createForm();
      this.cdr.markForCheck();
    });
  }

  private createForm() {
    const formGroup: { [key: string]: any } = {};
    this.formFields.forEach((field) => {
      formGroup[field.name] = [''];
    });
    this.form = this.fb.group(formGroup);
  }

  handleFormSubmit() {
    console.log('SUBMIT CLICKED ??');
    this.disabled = true;
    const amount = Object.keys(this.form?.value).reduce((acc, key) => {
      if (!acc) {
        acc = 0;
      }
      if (typeof +this.form?.value[key] === 'number') {
        acc += +this.form?.value[key];
      }
      return acc;
    }, 0);
    console.log({ amount });

    this.http
      .post(httpRoutes.ORDERS, {
        orderDetails: this.form?.value,
        userId: this.user?.id,
        status: OrderStatus.PENDING,
        paymentStatus: OrderPaymentStatus.PENDING,
        orderTotalPrice: amount,
      })
      .pipe(
        finalize(() => {
          this.disabled = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe((res) => {
        this.disabled = false;
      });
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
    if (files[0]) {
      this.handleFile(files[0]);
    }
  }

  onFileSelected(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const files = inputElement.files;
    console.log('Selected files:', files);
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
      this.cdr.markForCheck();
    };
  }
}
