import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import qs from 'qs';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class PaypalService {
  private readonly clientId =
    'AfUhDJBRcqb1QXfwWo84oa3yQouOff3M1N2CjQEYGSu65wTArEs5ZxdE_KN3XpJeSPXgY_TYPHnlnkj4';
  private readonly clientSecret =
    'EIwCzF7HComFImngygv9TEABIV5d85Ig1d4_ZNVV2ZEQ4Fc3Apm4wwqjYLXsTiCLt40U40iHvEHw9Hlu';
  constructor(private readonly httpService: HttpService) {}

  async getSubscription(data: any) {
    console.log('SUBSCRIPTIONDATA IS ::::', data);
    const accessToken = await this.getAccessToken();
    try {
      const response = await firstValueFrom(
        this.httpService.get(
          'https://api-m.sandbox.paypal.com/v1/billing/subscriptions/' +
            data.subscriptionId,
          {
            headers: {
              Authorization: 'Bearer ' + accessToken,
              'Content-Type': 'application/json',
            },
          }
        )
      );
      return response.data;
    } catch (error) {
      console.log(error);
    }
  }

  async getAccessToken() {
    const data = qs.stringify({
      grant_type: 'client_credentials',
      ignoreCache: 'true',
      return_authn_schemes: 'true',
      return_client_metadata: 'true',
      return_unconsented_scopes: 'true',
    });
    const config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: 'https://api-m.sandbox.paypal.com/v1/oauth2/token',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization:
          'Basic ' +
          Buffer.from(this.clientId + ':' + this.clientSecret).toString(
            'base64'
          ),
      },
      data: data,
    };
    try {
      const response = await firstValueFrom(
        this.httpService.post(config.url, config.data, {
          headers: {
            ...config.headers,
          },
        })
      );
      return response.data.access_token;
    } catch (error) {
      console.log(error);
    }
  }

  async cancelSubscription(data: any) {
    const accessToken = await this.getAccessToken();
    console.log('ACCESS TOKEN IS ::::', accessToken);
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          'https://api-m.sandbox.paypal.com/v1/billing/subscriptions/' +
            data.subscriptionId +
            '/cancel',
          {
            headers: {
              Authorization: 'Bearer ' + accessToken,
              'Content-Type': 'application/json',
            },
          }
        )
      );
      return response.data;
    } catch (error) {
      console.log(error);
    }
  }
}
