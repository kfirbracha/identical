import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { DomSanitizer } from '@angular/platform-browser';
import { User } from '@bina-dent-workspace';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { AuthService } from '../../../../../shared/services/auth/auth.service';

@Component({
  selector: 'app-message',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './message.component.html',
  styleUrl: './message.component.scss',
})
export class MessageComponent implements OnInit {
  sanitizer = inject(DomSanitizer);
  private authService = inject(AuthService);
  private user = this.authService.user() as User;
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.sender.set(this.message!.sender === this.user.id);
    this.isAdmin.set(this.user.role === 'admin');
    this.cdr.markForCheck();
    if (this.message?.image?.length) {
      this.handleFileFromUrl(this.message?.image);
    }
    console.log(this.message);
  }
  @Input() message?: {
    sender: string;
    content: string;
    image: string | null;
    imageType: string | null;
  };
  public sender = signal(false);
  public isAdmin = signal(false);
  isTslFile = signal(false);
  isImageFile = signal(false);
  isPdfFile = signal(false);
  file: File | null = null;
  filePreview: any;
  @Input() public index = 0;

  handleFileFromUrl(fileUrl: string) {
    console.log('handleFileFromUrl');

    const fileType = this.getFileTypeFromUrl(fileUrl);
    console.log({ fileType, url: fileUrl });

    this.isImageFile.set(fileType.startsWith('image'));
    this.isPdfFile.set(fileType === 'application/pdf');
    this.isTslFile.set(fileUrl.includes('.stl'));

    if (this.isTslFile()) {
      console.log('renderSTL');
      this.renderSTL(fileUrl, this.index);
    } else {
      this.filePreview = this.sanitizer.bypassSecurityTrustResourceUrl(fileUrl);
    }

    this.cdr.detectChanges();
  }

  private getFileTypeFromUrl(url: string): string {
    const extension = url.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return 'image/' + extension;
      case 'pdf':
        return 'application/pdf';
      case 'stl':
        return 'model/stl';
      default:
        return 'unknown';
    }
  }

  private renderSTL(url: string, index: number) {
    setTimeout(() => {
      const container = document.getElementById(`stl-preview-${index}`);
      if (!container) {
        console.error('Container not found');
        return;
      }

      // Ensure the container has dimensions
      container.style.width = '100px';
      container.style.height = '100px';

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
      renderer.setClearColor(0xeeeeee);
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0x404040, 2);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
      directionalLight.position.set(1, 1, 1).normalize();
      scene.add(directionalLight);

      const loader = new STLLoader();
      loader.load(
        url,
        (geometry) => {
          console.log('STL loaded:', geometry);
          geometry.center();
          const material = new THREE.MeshStandardMaterial({ color: 0x555555 });
          const mesh = new THREE.Mesh(geometry, material);
          scene.add(mesh);

          camera.position.set(0, 0, 20);
          camera.lookAt(mesh.position);

          const animate = () => {
            requestAnimationFrame(animate);
            mesh.rotation.x += 0.01;
            mesh.rotation.y += 0.01;
            renderer.render(scene, camera);
          };
          animate();
        },
        undefined,
        (error) => {
          console.error('Error loading STL:', error);
        }
      );

      // Handle window resize
      window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
      });
    }, 100);
  }

  sanitizeUrl() {
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.message!.image!);
  }
}
