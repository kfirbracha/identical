import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { firstValueFrom } from 'rxjs';
import { httpRoutes } from '../../shared/http/http.routes';
import { HttpService } from '../../shared/http/http.service';
import { AuthService } from '../../shared/services/auth/auth.service';

declare const paypal: any;

interface ImagePreview {
  url: SafeResourceUrl;
  file: File;
  uploaded: boolean;
  uploadProgress: number;
  angle?: number; // For 360-degree capture
  capturedFromCamera?: boolean;
}

interface CaptureGuide {
  angle: number;
  instruction: string;
  completed: boolean;
}

@Component({
  selector: 'app-image-chat',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  templateUrl: './image-chat.component.html',
  styleUrl: './image-chat.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageChatComponent implements OnDestroy, OnInit {
  ngOnInit(): void {
    this.startCamera();
  }

  private fb = inject(FormBuilder);
  private httpService = inject(HttpService);
  private authService = inject(AuthService);
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  @ViewChild('cameraVideo') cameraVideoRef!: ElementRef<HTMLVideoElement>;

  // Navigation method
  goBack() {
    this.router.navigate(['/dashboard']);
  }

  private user = this.authService.user() as User;

  public form = this.fb.group({
    userEmail: [
      this.user?.email || '',
      [Validators.required, Validators.email],
    ],
    userName: [this.user?.name || '', [Validators.required]],
  });

  public imagePreviews = signal<ImagePreview[]>([]);
  public isUploading = signal(false);
  public maxImages = 20;

  // PayPal payment
  public paypalPaymentWindow = signal(false);
  public isPaymentCompleted = signal(false);
  public isPayDisabled = signal(false);
  public paypalButtonInitialized = signal(false);
  public readonly basePrice = 149; // 149 ש"ח
  private readonly vatRate = 0.17; // 17% מע"מ
  public readonly totalPrice = this.basePrice * (1 + this.vatRate); // 174.33 ש"ח

  // Camera functionality
  public isCameraActive = signal(false);
  public videoStream = signal<MediaStream | null>(null);
  public currentCaptureIndex = signal(0);
  public captureMode = signal<'upload' | 'camera'>('upload');
  public isCapturing = signal(false);
  public currentFacingMode = signal<'user' | 'environment'>('environment');

  // 360-degree capture guides
  public captureGuides = signal<CaptureGuide[]>([
    { angle: 0, instruction: 'פנה ישר למצלמה', completed: false },
    { angle: 18, instruction: 'סובב ראש קלות ימינה', completed: false },
    { angle: 36, instruction: 'המשך לסובב ימינה', completed: false },
    { angle: 54, instruction: 'רבע סיבוב ימינה', completed: false },
    { angle: 72, instruction: 'המשך ימינה', completed: false },
    { angle: 90, instruction: 'פרופיל ימני מלא', completed: false },
    { angle: 108, instruction: 'המשך סיבוב', completed: false },
    { angle: 126, instruction: 'עוד קצת ימינה', completed: false },
    { angle: 144, instruction: 'ממשיך לסובב', completed: false },
    { angle: 162, instruction: 'כמעט גב', completed: false },
    { angle: 180, instruction: 'מחזור - גב המצלמה', completed: false },
    { angle: 198, instruction: 'התחלת צד שמאל', completed: false },
    { angle: 216, instruction: 'המשך שמאלה', completed: false },
    { angle: 234, instruction: 'עוד שמאלה', completed: false },
    { angle: 252, instruction: 'שלושת רבעי שמאל', completed: false },
    { angle: 270, instruction: 'פרופיל שמאלי מלא', completed: false },
    { angle: 288, instruction: 'המשך לחזור', completed: false },
    { angle: 306, instruction: 'כמעט חזרנו', completed: false },
    { angle: 324, instruction: 'עוד מעט', completed: false },
    { angle: 342, instruction: 'כמעט סיימנו', completed: false },
  ]);

  // Camera functionality methods
  async startCamera() {
    try {
      const desiredFacingMode = this.currentFacingMode();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: desiredFacingMode,
        },
      });

      this.videoStream.set(stream);
      this.isCameraActive.set(true);
      this.captureMode.set('camera');
      this.currentCaptureIndex.set(0);

      // Reset capture guides
      this.captureGuides.update((guides) =>
        guides.map((guide) => ({ ...guide, completed: false }))
      );

      this.cdr.markForCheck();

      // Wait a bit for the video element to be created and stream to be set
      setTimeout(() => {
        const videoElement = this.cameraVideoRef?.nativeElement;
        if (videoElement && stream) {
          videoElement.srcObject = stream;
          videoElement
            .play()
            .catch((err) => console.error('Error playing video:', err));
        }
      }, 100);
    } catch (error) {
      console.error('Error accessing camera:', error);
      // Fallback: if environment failed, try user (front) and vice versa
      try {
        const fallbackFacingMode =
          this.currentFacingMode() === 'environment' ? 'user' : 'environment';
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: fallbackFacingMode,
          },
        });

        this.currentFacingMode.set(fallbackFacingMode);
        this.videoStream.set(stream);
        this.isCameraActive.set(true);
        this.captureMode.set('camera');
        this.currentCaptureIndex.set(0);

        this.captureGuides.update((guides) =>
          guides.map((guide) => ({ ...guide, completed: false }))
        );

        this.cdr.markForCheck();

        setTimeout(() => {
          const videoElement = this.cameraVideoRef?.nativeElement;
          if (videoElement && stream) {
            videoElement.srcObject = stream;
            videoElement
              .play()
              .catch((err) => console.error('Error playing video:', err));
          }
        }, 100);
        return;
      } catch (fallbackError) {
        console.error('Fallback camera access also failed:', fallbackError);
      }
      let errorMessage = 'שגיאה בגישה למצלמה';

      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          errorMessage = 'יש לאשר גישה למצלמה כדי להשתמש בתכונה זו';
        } else if (error.name === 'NotFoundError') {
          errorMessage = 'לא נמצאה מצלמה במכשיר';
        }
      }

      this.snackBar.open(errorMessage, 'Close', {
        duration: 5000,
      });
    }
  }

  async flipCamera() {
    const current = this.currentFacingMode();
    const next: 'user' | 'environment' =
      current === 'environment' ? 'user' : 'environment';

    // Stop current tracks but keep camera mode active
    const existingStream = this.videoStream();
    if (existingStream) {
      existingStream.getTracks().forEach((track) => track.stop());
    }

    this.currentFacingMode.set(next);
    this.cdr.markForCheck();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: next,
        },
      });

      this.videoStream.set(stream);
      this.isCameraActive.set(true);
      this.captureMode.set('camera');

      setTimeout(() => {
        const videoElement = this.cameraVideoRef?.nativeElement;
        if (videoElement && stream) {
          videoElement.srcObject = stream;
          videoElement
            .play()
            .catch((err) => console.error('Error playing video:', err));
        }
      }, 50);
    } catch (e) {
      console.error('Error flipping camera:', e);
      this.snackBar.open('לא ניתן להחליף מצלמה', 'Close', { duration: 3000 });
    }
  }

  stopCamera() {
    const stream = this.videoStream();
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      this.videoStream.set(null);
    }
    this.isCameraActive.set(false);
    this.captureMode.set('upload');
    this.cdr.markForCheck();
  }

  async capturePhoto() {
    const stream = this.videoStream();
    if (!stream) {
      console.error('No video stream available');
      return;
    }

    this.isCapturing.set(true);
    this.cdr.markForCheck();

    try {
      // Use the existing video element from the template
      const videoElement = this.cameraVideoRef?.nativeElement;

      if (!videoElement) {
        throw new Error('Video element not found');
      }

      // Wait for video to be ready if needed
      if (videoElement.readyState < 2) {
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(
            () => reject(new Error('Video loading timeout')),
            5000
          );
          videoElement.onloadeddata = () => {
            clearTimeout(timeout);
            resolve(null);
          };
        });
      }

      // Create canvas to capture the frame
      const canvas = document.createElement('canvas');
      canvas.width = videoElement.videoWidth || 640;
      canvas.height = videoElement.videoHeight || 480;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Could not get canvas context');
      }

      // Draw the current frame
      ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

      // Convert to blob
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.9);
      });

      if (!blob) {
        throw new Error('Could not create image blob');
      }

      const currentIndex = this.currentCaptureIndex();
      const currentGuide = this.captureGuides()[currentIndex];

      // Create file from blob
      const file = new File(
        [blob],
        `capture_${currentIndex + 1}_${currentGuide.angle}deg.jpg`,
        {
          type: 'image/jpeg',
        }
      );

      // Create preview URL
      const url = URL.createObjectURL(blob);
      const imagePreview: ImagePreview = {
        url: this.sanitizer.bypassSecurityTrustResourceUrl(url),
        file,
        uploaded: false,
        uploadProgress: 0,
        angle: currentGuide.angle,
        capturedFromCamera: true,
      };

      this.imagePreviews.update((prev) => [...prev, imagePreview]);

      // Mark current guide as completed
      this.captureGuides.update((guides) =>
        guides.map((guide, index) =>
          index === currentIndex ? { ...guide, completed: true } : guide
        )
      );

      // Move to next capture
      if (currentIndex < this.captureGuides().length - 1) {
        this.currentCaptureIndex.set(currentIndex + 1);

        // Show success feedback
        this.snackBar.open(`תמונה ${currentIndex + 1} נשמרה בהצלחה!`, '', {
          duration: 1500,
        });
      } else {
        // All photos captured
        this.snackBar.open('כל התמונות נלכדו בהצלחה!', 'Close', {
          duration: 3000,
        });
        this.stopCamera();
      }
    } catch (error) {
      console.error('Error capturing photo:', error);
      this.snackBar.open('שגיאה בצילום התמונה. נסה שוב.', 'Close', {
        duration: 3000,
      });
    } finally {
      this.isCapturing.set(false);
      this.cdr.markForCheck();
    }
  }

  switchToUploadMode() {
    this.stopCamera();
    this.captureMode.set('upload');
  }

  getCurrentInstruction(): string {
    const currentIndex = this.currentCaptureIndex();
    const guides = this.captureGuides();
    if (currentIndex < guides.length) {
      return guides[currentIndex].instruction;
    }
    return 'צילום הושלם';
  }

  getProgress(): number {
    const completed = this.captureGuides().filter(
      (guide) => guide.completed
    ).length;
    return (completed / this.captureGuides().length) * 100;
  }

  getCurrentAngle(): number {
    const currentIndex = this.currentCaptureIndex();
    const guides = this.captureGuides();
    if (currentIndex < guides.length) {
      return guides[currentIndex].angle;
    }
    return 0;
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

      // Validate file type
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

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        this.snackBar.open('File size must be less than 10MB', 'Close', {
          duration: 3000,
        });
        continue;
      }

      this.handleFile(file);
    }

    // Reset input
    inputElement.value = '';
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();

    const files = event.dataTransfer?.files;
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

      if (!file.type.startsWith('image/')) {
        this.snackBar.open('Only image files are allowed', 'Close', {
          duration: 3000,
        });
        continue;
      }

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
        capturedFromCamera: false,
      };

      this.imagePreviews.update((prev) => [...prev, imagePreview]);
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  ngOnDestroy() {
    this.stopCamera();
  }

  removeImage(index: number) {
    this.imagePreviews.update((prev) => prev.filter((_, i) => i !== index));
    this.cdr.markForCheck();
  }

  async createImageChat() {
    if (this.form.invalid) {
      this.snackBar.open('Please fill in all required fields', 'Close', {
        duration: 3000,
      });
      return;
    }

    if (this.imagePreviews().length === 0) {
      this.snackBar.open('Please select at least one image', 'Close', {
        duration: 3000,
      });
      return;
    }

    // If payment already completed, proceed with API call
    if (this.isPaymentCompleted()) {
      await this.proceedWithChatCreation();
      return;
    }

    // Open PayPal payment window
    this.paypalPaymentWindow.set(true);
    this.paypalButtonInitialized.set(false);
    this.isPaymentCompleted.set(false);
    this.cdr.markForCheck();
  }

  private async proceedWithChatCreation() {
    this.isUploading.set(true);
    this.cdr.markForCheck();

    try {
      // Upload all images first
      const uploadedUrls = await this.uploadImages();

      // Create the image chat
      const chatData = {
        images: uploadedUrls,
        userEmail: this.form.value.userEmail || '',
        userName: this.form.value.userName || '',
        userId: this.user.id,
        creationDate: new Date().getTime(),
      };

      await firstValueFrom(
        this.httpService.post(httpRoutes.CREATE_IMAGE_CHAT, chatData)
      );

      this.snackBar.open('Image chat created successfully!', 'Close', {
        duration: 3000,
      });

      // Reset form and payment state
      this.form.reset();
      this.imagePreviews.set([]);
      this.isPaymentCompleted.set(false);
      this.paypalPaymentWindow.set(false);
      this.paypalButtonInitialized.set(false);

      // Optionally redirect to dashboard or show success message
      this.router.navigate(['/dashboard']);
    } catch (error) {
      console.error('Error creating image chat:', error);
      this.snackBar.open(
        'Error creating image chat. Please try again.',
        'Close',
        {
          duration: 3000,
        }
      );
    } finally {
      this.isUploading.set(false);
      this.cdr.markForCheck();
    }
  }

  onPayWithPaypal() {
    // Prevent multiple initializations
    if (this.paypalButtonInitialized()) {
      return;
    }

    this.isPayDisabled.set(true);
    this.paypalButtonInitialized.set(true);

    // Clear any existing PayPal buttons
    const container = document.getElementById('paypal-button-container');
    if (container) {
      container.innerHTML = '';
    }

    paypal
      .Buttons({
        createOrder: (
          _data: unknown,
          actions: {
            order: {
              create: (input: {
                purchase_units: Array<{
                  amount: { value: string; currency_code?: string };
                }>;
              }) => unknown;
            };
          }
        ) => {
          // Calculate adjusted amount to account for PayPal fees
          const fixedFee = 0.49;
          const percentageFee = 0.0349;
          const adjustedAmount = (
            (this.totalPrice + fixedFee) /
            (1 - percentageFee)
          ).toFixed(2);

          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  value: adjustedAmount,
                  currency_code: 'ILS',
                },
              },
            ],
          });
        },
        onApprove: (
          _data: unknown,
          actions: {
            order: {
              capture: () => Promise<{
                purchase_units: Array<{ amount: { value: string } }>;
                payer?: { name?: { given_name?: string } };
              }>;
            };
          }
        ) => {
          return actions.order.capture().then((details) => {
            console.log('Payment successful:', details);
            this.isPaymentCompleted.set(true);
            this.isPayDisabled.set(false);
            this.paypalPaymentWindow.set(false);
            this.cdr.markForCheck();

            // Proceed with chat creation after payment
            this.proceedWithChatCreation();
          });
        },
        onError: (err: unknown) => {
          console.error('PayPal Checkout error:', err);
          this.isPayDisabled.set(false);
          this.snackBar.open('שגיאה בתשלום. נסה שוב.', 'Close', {
            duration: 3000,
          });
          this.cdr.markForCheck();
        },
        onCancel: () => {
          this.isPayDisabled.set(false);
          this.cdr.markForCheck();
        },
      })
      .render('#paypal-button-container');
  }

  closePaymentWindow() {
    this.paypalPaymentWindow.set(false);
    this.paypalButtonInitialized.set(false);
    // Clear PayPal button container
    const container = document.getElementById('paypal-button-container');
    if (container) {
      container.innerHTML = '';
    }
    this.cdr.markForCheck();
  }

  private async uploadImages(): Promise<string[]> {
    const images = this.imagePreviews();
    const uploadedUrls: string[] = [];

    for (let i = 0; i < images.length; i++) {
      const image = images[i];

      // Update progress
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

        uploadedUrls.push((response as { documentUrl: string }).documentUrl);

        // Update progress to complete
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
}
