import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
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

interface Option {
  value: string;
  label: string;
  englishLabel: string;
}

interface FormFieldInterface {
  name: string;
  type: string;
  options?: Option[];
}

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
          const options = field.options?.map((option) => {
            console.log({ option });

            return this.fb.group({
              value: [option.value, Validators.required],
              label: [option.label, Validators.required],
              englishLabel: [option.englishLabel, Validators.required],
            });
          });
          this.formGroups[field.name] = this.fb.group({
            id: [field.id, Validators.required],
            name: [field.name, Validators.required],
            englishName: [field.englishName, Validators.required],
            options: this.fb.array(options || []),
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

  getOptionsFormGroup(field: FormField): FormArray {
    return this.getFormGroup(field).get('options') as FormArray;
  }

  getOption(field: FormField, option: string, i: number): FormControl {
    const optionsArray = this.getOptionsFormGroup(field);
    return optionsArray.at(i).get(option) as FormControl;
  }
  getOptionsFormArray(field: FormField): FormArray {
    return this.getFormGroup(field).get('options') as FormArray;
  }

  saveField(field: FormField) {
    const updatedField = this.getFormGroup(field).value;
    console.log('Updated Field:', updatedField);
    this.http
      .post<null, FormField>(httpRoutes.UPDATE_FIELD, updatedField)
      .subscribe((res) => {
        console.log('Updated Field:', res);
        this.fetchFormFields();
      });
  }

  addOption(field: FormField) {
    const optionsArray = this.getOptionsFormArray(field);
    optionsArray.push(
      this.fb.group({
        value: ['', Validators.required],
        label: ['', Validators.required],
        englishLabel: ['', Validators.required],
      })
    );
  }

  deleteOption(field: FormField, index: number) {
    const optionsArray = this.getOptionsFormArray(field);
    optionsArray.removeAt(index);
  }
}
