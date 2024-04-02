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
import { OrderPaymentStatus, OrderStatus } from '@bina-dent-workspace';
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
  form?: FormGroup;
  formFields!: FormField[];
  disabled = false;
  ngOnInit(): void {
    this.http.post(httpRoutes.FORM_FIELDS).subscribe((res) => {
      this.formFields = res as FormField[];
      console.log(this.formFields);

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
        userId: this.authService.user,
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
        console.log({ res });
        this.disabled = false;
      });
    console.log(this.form?.value);
  }
}
