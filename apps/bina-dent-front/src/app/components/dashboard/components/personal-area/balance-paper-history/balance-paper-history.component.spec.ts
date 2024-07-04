import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BalancePaperHistoryComponent } from './balance-paper-history.component';

describe('BalancePaperHistoryComponent', () => {
  let component: BalancePaperHistoryComponent;
  let fixture: ComponentFixture<BalancePaperHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BalancePaperHistoryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BalancePaperHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
