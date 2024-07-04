import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClientAddBalanceDialogComponent } from './client-add-balance-dialog.component';

describe('ClientAddBalanceDialogComponent', () => {
  let component: ClientAddBalanceDialogComponent;
  let fixture: ComponentFixture<ClientAddBalanceDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientAddBalanceDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientAddBalanceDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
