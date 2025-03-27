import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { OrderPaymentStatus, OrderStatus, User } from '@bina-dent-workspace';
import { finalize, firstValueFrom } from 'rxjs';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { FormField } from '../../../../shared/interfaces/form-field.interface';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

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
    MatDialogModule,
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
  private dialog = inject(MatDialog);
  public user = this.authService.user() as User;
  private file?: File;
  filePreview?: SafeResourceUrl;
  isPdfFile = false;
  isImageFile = false;
  isTslFile = signal(false);

  rejectionNote?: string;
  form?: FormGroup;
  formFields?: FormField[];
  disabled = false;
  ngOnInit(): void {
    this.http.post(httpRoutes.FORM_FIELDS).subscribe((res) => {
      this.formFields = res as FormField[];

      this.createForm();
      this.cdr.markForCheck();
    });
  }

  private createForm() {
    const formGroup: { [key: string]: any } = {};
    this.formFields?.forEach((field) => {
      if (field.name === 'כתרים') {
        formGroup['כמות כתרים'] = [0];
      }
      formGroup[field.name] = [this.route.snapshot.queryParams[field.name]] ?? [
        '',
      ];
    });

    this.form = this.fb.group(formGroup);
  }

  async handleFormSubmit() {
    this.disabled = true;

    let document;
    if (this.file) {
      const formData = new FormData();
      formData.append('file', this.file);
      await firstValueFrom(
        this.http.post(httpRoutes.UPLOAD_FILE, formData)
      ).then((res) => {
        this.sendFormDataToServer((res as any).documentUrl);
      });
    } else {
      this.sendFormDataToServer();
    }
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

  onFileSelected(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const files = inputElement.files;
    console.log({ files });

    if (files?.[0]) {
      this.handleFile(files[0]);
    }
  }

  handleFile(file: File) {
    console.log('handleFile');

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const fileType = file.type;
      console.log({ fileType, name: file.name });

      this.isImageFile = fileType.startsWith('image');
      this.isPdfFile = fileType === 'application/pdf';
      this.isTslFile.set(file.name.endsWith('.stl'));
      this.file = file;

      if (this.isTslFile()) {
        console.log('renderSTL');

        this.renderSTL(reader.result as string);
      } else {
        this.filePreview = this.sanitizer.bypassSecurityTrustResourceUrl(
          reader.result as string
        );
      }

      this.cdr.detectChanges();
    };
  }
  private renderSTL(dataUrl: string) {
    setTimeout(() => {
      const container = document.getElementById('stl-preview');
      console.log({ container });

      if (!container) return;

      // Clear previous content
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        75,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
      );
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(container.clientWidth, container.clientHeight);
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0x404040, 2);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
      directionalLight.position.set(1, 1, 1).normalize();
      scene.add(directionalLight);
      const loader = new STLLoader();
      const blob = this.dataURLtoBlob(dataUrl);
      const url = URL.createObjectURL(blob);

      loader.load(url, (geometry) => {
        geometry.center();
        const material = new THREE.MeshStandardMaterial({ color: 0x555555 });
        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        camera.position.set(0, 0, 20);
        const animate = () => {
          requestAnimationFrame(animate);
          mesh.rotation.x += 0.01;
          mesh.rotation.y += 0.01;
          renderer.render(scene, camera);
        };
        animate();
      });

      // Handle window resize
      window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
      });
    }, 100);
  }
  private dataURLtoBlob(dataUrl: string): Blob {
    const byteString = atob(dataUrl.split(',')[1]);
    const mimeString = dataUrl.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
  }

  private sendFormDataToServer(documentUrl?: string) {
    const amount = Object.keys(this.form?.value).reduce((acc, key) => {
      console.log({ acc, key, form: this.form?.value });

      if (!acc) {
        acc = 0;
      }

      const formField = this.formFields?.find(
        (field) =>
          field.options?.findIndex(
            (option) => option.label === this.form?.value[key]
          ) !== -1
      );
      if (!formField) {
        return acc;
      }
      console.log({ formField, key: this.form?.value[key] });

      const option = formField?.options?.find(
        (option) => option.label === this.form?.value[key]
      )?.value;

      if (formField && option) {
        console.log({ option, formField, acc });
        if (formField.name === 'כתרים') {
          console.log(this.form?.value['כמות כתרים']);

          acc += +option * (this.form?.value['כמות כתרים'] || 1);
        } else {
          acc += +option;
        }
      }

      return acc;
    }, 0);

    this.http
      .post(httpRoutes.ORDERS, {
        orderDetails: {
          ...this.form?.value,
          creationDate: Date.now(),
          'צירוף קבצים': documentUrl,
        },
        userId: this.user?.id,
        status: OrderStatus.PENDING,
        paymentStatus: OrderPaymentStatus.PENDING,
        orderTotalPrice: Math.round(amount * 1.18),
      })
      .pipe(
        finalize(() => {
          this.disabled = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe((res: any) => {
        this.dialog.open(ConfirmDialogComponent, {
          height: '200px',
          width: '400px',
          data: {
            orderId: res.orderId,
            text: res.success
              ? `הזמנתך מספר #${res.orderId} נקלטה בהצלחה`
              : 'משהו השתבש',
            buttonText: res.success ? 'המשך' : 'חזור',
            buttonColor: res.success ? 'primary' : 'secondary',
            isNavigation: res.success,
          },
        });
        this.disabled = false;
      });
  }
}
