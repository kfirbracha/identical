// mailer.service.ts
import { Order, OrderDetails } from '@bina-dent-workspace';
import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { Attachment } from 'nodemailer/lib/mailer';
import { FirestoreService } from '../../firestore.service';
@Injectable()
export class MailerService {
  private transporter: nodemailer.Transporter;

  constructor(private firebaseService: FirestoreService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'identicalsolutions.il@gmail.com',
        pass: 'ulgq keux wphu pldh',
      },
    });
  }

  async sendMail(
    to: string,
    subject?: string,
    text?: string,
    attachments?: Attachment[]
  ) {
    const mailOptions = {
      from: 'identicalsolutions.il',
      to,
      subject,
      text,
      attachments,
    };
    try {
      await this.transporter.sendMail(mailOptions);
      return { emailStatus: 'success' };
    } catch (error) {
      return { emailStatus: 'error' };
    }
  }

  // private async compileTemplate(
  //   templateName: string,
  //   data: any
  // ): Promise<string> {
  //   console.log({ data });
  //   // const filePath = path.resolve(
  //   //   process.cwd(),
  //   //   'apps/bina-dent-back/src/assets',
  //   //   `${templateName}.html`
  //   // );

  //   const filePath = path.resolve(
  //     __dirname,
  //     '..',
  //     'assets',
  //     `${templateName}.html`
  //   );
  //   // const filePath = path.join(
  //   //   __dirname,
  //   //   '..',
  //   //   'assets',
  //   //   `${templateName}.html`
  //   // );
  //   const templateHtml = readFileSync(filePath, 'utf8');
  //   const template = compile(templateHtml);
  //   return template(data);
  // }
  public async orderHtmlTemplate(order: Order): Promise<string> {
    const orderDetailsKeys: string[] = [];
    const orderDetailsFiltered: { [key: string]: any } = Object.keys(
      order.orderDetails!
    ).reduce(
      (accu, curr: keyof OrderDetails) => {
        if (!accu) {
          accu = {};
        }
        if (
          order.orderDetails![curr] &&
          curr !== 'תגובות' &&
          curr !== 'documentUrl'
        ) {
          const value =
            curr === 'creationDate'
              ? new Date(order.orderDetails!.creationDate)
              : order.orderDetails![curr];
          accu = {
            ...accu,
            [curr]: value,
          };
          orderDetailsKeys.push(curr);
        }
        return accu;
      },

      {}
    );
    const formFields = await this.firebaseService.getFormFields();
    const orderDetailsString = orderDetailsKeys
      .map((orderDetail) => {
        const formField = formFields.find(
          (field) => field.name === orderDetail
        );
        if (formField) {
          if (formField.type !== 'select') {
            return `${formField.name}: ${
              order.orderDetails![orderDetail as keyof OrderDetails]
            } ,`;
          }
          const option = formField.options?.find(
            (option: any) =>
              option.value ===
              order.orderDetails![orderDetail as keyof OrderDetails]
          );
          return `${formField.name}: 
        ${option?.label} , `;
        }
      })
      .join('');

    // const htmlTemplate = await this.compileTemplate('order.template', {
    //   orderDetails: orderDetailsString,
    //   orderId: order.order,
    //   patientName: order.orderDetails!['שם הפציינט'],
    //   userName: await this.firebaseService
    //     .getUsers(order.userId)
    //     .then((user) => user.name),
    // });
    return this.orderHtmlStringTemplate({
      userName: await this.firebaseService
        .getUsers(order.userId)
        .then((user) => user.name),
      patientName: order.orderDetails!['שם הפציינט'],
      orderId: order.order.toString(),
      orderDetails: orderDetailsString,
    });
  }

  private orderHtmlStringTemplate = ({
    userName,
    patientName,
    orderDetails,
    orderId,
  }: {
    userName: string;
    patientName: string;
    orderDetails: string;
    orderId: string;
  }) => {
    return `<html>
  <style>
    .flex-row {
      display: flex;
      flex-direction: row;
    }
    .flex-column {
      display: flex;
      flex-direction: column;
    }
    .space-around {
      justify-content: space-around;
    }

    .order-id-block {
      margin-right: 20px;
      padding: 5px;
      border: 1px solid black;
    }
    .underline {
      text-decoration: underline;
    }
  </style>
  <body>
  <img src="https://firebasestorage.googleapis.com/v0/b/dental-d4473.appspot.com/o/system%2Fbina-dent-logo.png?alt=media&token=240e04b0-ee50-4c0a-9d27-6f4cc7beb4a8"
  style="width: 220px; height: 150px;margin-top:15px;aspect-ration: auth 150/220;"
  />
    <div class="flex-row" style="margin-bottom: 40px;">
      <div class="order-id-block">#${orderId}</div>
      <div class="flex-column space-around">
        <div>Dr : <span class="underline"> ${userName} </span></div>
        <div>
          Pt :
          <span class="underline"> ${patientName} </span>
        </div>
      </div>
    </div>
    <div class="underline" dir="rtl" style="padding: 40px 20px">
      <span style="padding: 5px 30px"> ${orderDetails} </span>
    </ג>
    <div></div>
  </body>
</html>

`;
  };
}
