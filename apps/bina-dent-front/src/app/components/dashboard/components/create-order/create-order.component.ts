import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';

interface FormField {
  type: string;
  name: string;
  placeholder: string;
  options?: { value: string; label: string }[];
}

@Component({
  selector: 'app-create-order',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatOptionModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './create-order.component.html',
  styleUrl: './create-order.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateOrderComponent implements OnInit {
  private fb = inject(FormBuilder);
  private http = inject(HttpService);
  private cdr = inject(ChangeDetectorRef);
  form?: FormGroup;
  formFields!: FormField[];
  ngOnInit(): void {
    this.http.post(httpRoutes.FORM_FIELDS).subscribe((res) => {
      this.formFields = res as FormField[];
      this.createForm();
      this.cdr.markForCheck();
    });
  }

  private createForm() {
    // const formGroup: { [key: string]: any } = {};
    this.form = this.fb.group(
      this.formFields.reduce((acc, field) => {
        if (!acc) {
          acc = {};
        }
        acc = {
          ...acc,
          [`${field.name}`]: [''],
        };
        return acc;
      }, {})
    );
    // this.form = this.fb.group(formGroup);
    console.log(this.form);
  }
}
