import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { OrdersQuickViewComponent } from './orders-quick-view.component';

describe('OrdersQuickViewComponent', () => {
  let component: OrdersQuickViewComponent;
  let fixture: ComponentFixture<OrdersQuickViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        OrdersQuickViewComponent,
        HttpClientModule,
        NoopAnimationsModule,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OrdersQuickViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
