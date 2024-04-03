import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { OrdersDialogComponent } from './orders-dialog.component';

describe('OrdersDialogComponent', () => {
  let component: OrdersDialogComponent;
  let fixture: ComponentFixture<OrdersDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrdersDialogComponent, NoopAnimationsModule],
      providers: [
        {
          provide: MatDialogRef,
          useValue: {
            close: () => {
              console.log('close');
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OrdersDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
