// mailer.service.ts
import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'identicalsolutions.il@gmail.com',
        pass: 'ulgq keux wphu pldh',
      },
    });
  }

  async sendMail(to: string, subject?: string, text?: string) {
    const mailOptions = {
      from: 'identicalsolutions.il@gmail.com',
      to,
      subject,
      text,
    };
    try {
      await this.transporter.sendMail(mailOptions);
      return { emailStatus: 'success' };
    } catch (error) {
      return { emailStatus: 'error' };
    }
  }
}
