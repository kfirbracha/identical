import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LocalstorageService {
  orderType = 'orderType';

  setOrderType(orderType: string) {
    localStorage.setItem(this.orderType, orderType);
  }

  getOrderType() {
    return localStorage.getItem(this.orderType);
  }
  clearOrderType() {
    localStorage.removeItem(this.orderType);
  }
}
