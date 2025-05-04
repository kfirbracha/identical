import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class PayPalScriptService {
  private scriptLoaded = false;

  loadScript(clientId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.scriptLoaded) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=AfUhDJBRcqb1QXfwWo84oa3yQouOff3M1N2CjQEYGSu65wTArEs5ZxdE_KN3XpJeSPXgY_TYPHnlnkj4&buyer-country=US&currency=USD&components=buttons&enable-funding=venmo,paylater,card"
`;
      script.onload = () => {
        this.scriptLoaded = true;
        resolve();
      };
      script.onerror = (error) => reject(error);

      document.body.appendChild(script);
    });
  }
}
