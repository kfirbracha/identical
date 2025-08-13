import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';

@Controller('whatsapp')
export class WhatsappController {
  private readonly logger = new Logger(WhatsappController.name);

  constructor(private readonly whatsappService: WhatsappService) {}

  @Get('test-connection')
  async testConnection() {
    this.logger.log('Testing WhatsApp connection...');
    const isConnected = await this.whatsappService.testConnection();
    return {
      connected: isConnected,
      timestamp: new Date().toISOString(),
      message: isConnected
        ? 'WhatsApp API is working!'
        : 'WhatsApp API connection failed',
    };
  }

  // @Get('troubleshoot')
  // async troubleshoot() {
  //   this.logger.log('Running WhatsApp troubleshooting...');
  //   // const results = await this.whatsappService.troubleshoot();
  //   return {
  //     ...results,
  //     timestamp: new Date().toISOString(),
  //   };
  // }

  // @Get('account-info')
  // async getAccountInfo() {
  //   this.logger.log('Getting WhatsApp account info...');
  //   const info = await this.whatsappService.getAccountInfo();
  //   return {
  //     accountInfo: info,
  //     timestamp: new Date().toISOString(),
  //   };
  // }

  @Post('send-test-message')
  async sendTestMessage(@Body() body: { phone: string; message?: string }) {
    this.logger.log(`Sending test message to ${body.phone}...`);

    if (!body.phone) {
      return {
        success: false,
        error: 'Phone number is required',
        timestamp: new Date().toISOString(),
      };
    }

    const result = await this.whatsappService.sendMessage(body.phone);
    return {
      ...result,
      phone: body.phone,
      timestamp: new Date().toISOString(),
    };
  }

  @Get('status')
  async getStatus() {
    this.logger.log('Getting WhatsApp service status...');

    const connectionTest = await this.whatsappService.testConnection();
    // const troubleshootResults = await this.whatsappService.troubleshoot();

    return {
      status: connectionTest ? 'CONNECTED' : 'DISCONNECTED',
      connectionTest,
      // troubleshootResults,
      timestamp: new Date().toISOString(),
      // recommendations: troubleshootResults.recommendations || [],
    };
  }
}
