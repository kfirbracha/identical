import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BalanceChargingHistoryComponent } from './balance-charging-history.component';

describe('BalanceChargingHistoryComponent', () => {
  let component: BalanceChargingHistoryComponent;
  let fixture: ComponentFixture<BalanceChargingHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BalanceChargingHistoryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BalanceChargingHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
