import { CommonModule, CurrencyPipe } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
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
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { FormField } from '../../../../shared/interfaces/form-field.interface';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { DeliveryDateService } from '../../../../shared/services/delivery-date/delivery-date.service';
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
  providers: [CurrencyPipe],
  styleUrl: './ticket.component.scss',
})
export class TicketComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private httpService = inject(HttpService);
  public order = signal<Ticket | undefined>(undefined);
  private sanitizer = inject(DomSanitizer);
  isImageFile = false;
  isPdfFile = false;
  private file?: File;
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);
  private user = this.authService.user() as User;
  private fb = inject(FormBuilder);
  filePreviews: SafeResourceUrl[] = [];
  isTslFile = false;

  currencyPipe = inject(CurrencyPipe);

  orderDetails = {};
  messageContent = new FormControl();
  filePreview?: SafeResourceUrl;
  private formFields: FormField[] = [];
  private deliveryDateService = inject(DeliveryDateService);
  expectedDeliveryDate = '';
  deliveryDateClass = '';

  ngOnInit(): void {
    this.httpService
      .post(httpRoutes.FORM_FIELDS)
      .subscribe((res) => (this.formFields = res as FormField[]));
    this.getOrderDetails();
  }

  private getOrderDetails() {
    this.httpService
      .post<null, Order>(
        httpRoutes.ORDERS + '/order/' + this.route.snapshot.params['id']
      )
      .subscribe((res: Order) => {
        this.order.set({ ...res, ticket: '#' + res.order });

        if (res.orderDetails) {
          this.orderDetails = res.orderDetails;
          const orderTotalPrice = this.order()?.orderTotalPrice;
          if (!orderTotalPrice || orderTotalPrice === 0) {
            const total = Object.entries(res.orderDetails).reduce(
              (sum, [_, value]) => {
                if (_ === 'creationDate') {
                  return sum;
                }
                const formField = this.formFields.find(
                  (field) => field.name === _
                );
                const option = formField?.options?.find(
                  (option) => option.label === value
                );
                const price = option?.value;

                if (price && typeof +price === 'number') {
                  console.log('price ADd', Number(price) || 0);

                  sum += Number(price) || 0;
                }
                return sum;
              },
              0
            );
            this.order.set({ ...this.order()!, orderTotalPrice: total });
          }
        }

        // Calculate expected delivery date if creationDate is available
        if (res.creationDate || res.status) {
          this.expectedDeliveryDate =
            this.deliveryDateService.getExpectedDeliveryDate(
              res.creationDate || 0,
              res.status
            );
          this.deliveryDateClass =
            this.deliveryDateService.getDeliveryDateClass(
              res.creationDate || 0,
              res.status
            );
        }

        this.cdr.markForCheck();
      });
  }
  async sendMessage() {
    console.log('sendMessage');
    console.log(this.messageContent.value);
    console.log(this.file);

    if (this.file) {
      const formData = new FormData();
      formData.append('file', this.file);
      await firstValueFrom(
        this.httpService.post(httpRoutes.UPLOAD_FILE, formData)
      ).then((res: any) => {
        this.sendFormDataToServer((res as any).documentUrl);
        console.log((res as any).documentUrl);
      });
    } else {
      this.sendFormDataToServer();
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
      const fileType = file.type;
      this.isTslFile = file.name.endsWith('.stl');
      this.file = file;

      if (this.isTslFile) {
        this.renderSTL(reader.result as string);
      } else {
        const previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
          reader.result as string
        );
        this.filePreviews.push(previewUrl);
      }

      this.cdr.detectChanges();
    };
  }

  private renderSTL(dataUrl: string) {
    setTimeout(() => {
      const container = document.getElementById('stl-preview');
      if (!container) return;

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

  async sendFormDataToServer(documentUrl?: string) {
    this.httpService
      .post(httpRoutes.ADD_MESSAGE, {
        image: documentUrl,
        body: this.messageContent.value,
        author: this.user.id,
        imageType: this.file?.type.length ? this.file.type : 'stl',
        creationDate: new Date().getTime(),
        orderId: this.route.snapshot.params['id'],
      })
      .subscribe((res: any) => {
        this.getOrderDetails();
        this.messageContent.reset();
      });
  }

  public getItemLabel(item: any) {
    const { key, value } = item;
    const field = this.formFields.find((field) => field.name === key);
    console.log({ field });

    const option = field?.options?.find((option) => option.label === value);
    console.log({ option });

    let price: string | number = '';
    if (
      option?.value &&
      !isNaN(Number(option.value)) &&
      Number(option.value) !== 0
    ) {
      if (field?.name === 'כתרים') {
        price =
          this.currencyPipe.transform(
            Number(option.value) *
              Number(this.order()?.orderDetails?.['כמות כתרים'] || 0),
            'ILS',
            'symbol',
            '1.2-2'
          ) || '';
      } else {
        price =
          this.currencyPipe.transform(
            Number(option.value),
            'ILS',
            'symbol',
            '1.2-2'
          ) || '';
      }
    }
    return `${value} : ${key} ${
      typeof price === 'number' ? ' - ' + price : price
    }  `;
  }

  public getItemArray(item: any) {
    return Array.isArray(item) ? item : [item];
  }
}
