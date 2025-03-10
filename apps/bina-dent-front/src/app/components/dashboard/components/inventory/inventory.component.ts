import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { FormField } from '../../../../shared/interfaces/form-field.interface';

@Component({
  selector: 'app-inventory',
  templateUrl: './inventory.component.html',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    CommonModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatIconModule,
    MatExpansionModule,
  ],
  styleUrls: ['./inventory.component.scss'],
})
export class InventoryComponent implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  formFields = signal<FormField[]>([]);
  inventoryForm: FormGroup;
  fields: FormField[] = [
    // Add more fields as needed
  ];
  displayedColumns: string[] = ['name', 'actions'];
  expandedElement = signal<any>(null);
  formGroups: { [key: string]: FormGroup } = {};

  // eslint-disable-next-line @typescript-eslint/ban-types
  private debounce(func: Function, wait: number) {
    let timeout: ReturnType<typeof setTimeout> | null = null;
    return (...args: unknown[]) => {
      // eslint-disable-next-line @typescript-eslint/no-this-alias
      const context = this;
      if (timeout) {
        clearTimeout(timeout);
      }
      timeout = setTimeout(() => {
        func.apply(context, args);
      }, wait);
    };
  }

  constructor(private http: HttpService, private fb: FormBuilder) {
    this.inventoryForm = this.fb.group({});
    this.toggleRow = this.debounce(this.toggleRow.bind(this), 300);
  }

  ngOnInit(): void {
    this.fetchFormFields();
  }

  fetchFormFields() {
    this.http
      .post<null, FormField[]>(httpRoutes.FORM_FIELDS)
      .subscribe((fields) => {
        this.formFields.set(fields);
        fields.forEach((field) => {
          this.formGroups[field.name] = this.fb.group({
            name: [field.name, Validators.required],
            type: [field.type, Validators.required],
            options: [field.options || []],
          });
        });

        if (fields.length > 0) {
          // this.expandedElement.set(fields[0]);
        }
      });
  }

  toggleRow(field: FormField) {
    console.log('Toggling row:', field);
    const currentExpanded = this.expandedElement();
    console.log(currentExpanded);

    this.expandedElement.set(currentExpanded === field ? null : field);
    console.log('Expanded element:', this.expandedElement());
    this.cdr.detectChanges();
  }

  getFormGroup(field: FormField): FormGroup {
    return this.formGroups[field.name];
  }

  getFieldProperties(field: FormField) {
    return [
      { name: 'name', label: 'Name' },
      // { name: 'label', label: 'Label' },
      { name: 'type', label: 'Type' },
      { name: 'options', label: 'options' },
      // Add more properties as needed
    ];
  }

  saveField(field: FormField) {
    const updatedField = this.getFormGroup(field).value;
    console.log('Updated Field:', updatedField);
    // Update the field in your data source as needed
  }
}
