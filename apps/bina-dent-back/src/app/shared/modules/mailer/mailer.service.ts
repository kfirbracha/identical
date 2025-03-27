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

    const newOrderDetails = orderDetailsKeys.reduce((accu, curr) => {
      if (!accu) {
        accu = {};
        return accu;
      }
      const formField = formFields.find((field) => field.name === curr);
      if (formField) {
        if (formField.type !== 'select') {
          accu = {
            ...accu,
            [formField.englishName]:
              order.orderDetails![curr as keyof OrderDetails],
          };
          return accu;
        }

        const option = formField.options?.find((option: any) => {
          console.log({ optionValue: option.value });
          console.log({
            orderValue: order.orderDetails![curr as keyof OrderDetails],
          });
          return (
            option.label === order.orderDetails![curr as keyof OrderDetails]
          );
        });
        console.log({ option });

        accu = { ...accu, [formField.englishName]: option?.englishLabel };
        return accu;
      } else {
        accu = {
          ...accu,
          [curr]: order.orderDetails![curr as keyof OrderDetails],
        };
      }
      return accu;
    }, {});

    return this.orderHtmlStringTemplate({
      userName: await this.firebaseService
        .getUsers(order.userId)
        .then((user) => user.name),
      patientName: order.orderDetails!['שם הפציינט'],
      orderId: order.order.toString(),
      orderDetails: newOrderDetails,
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
    orderDetails: { [key: string]: any };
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
    }
    .underline {
      text-decoration: underline;
    }
  </style>
  <body style="margin: 0 20px" dir="${'ltr'}">
  <div style="text-align:center;display:flex;width:100%;justify-content:center"> 
  <img src="https://firebasestorage.googleapis.com/v0/b/dental-d4473.appspot.com/o/system%2Fbina-dent-logo.png?alt=media&token=240e04b0-ee50-4c0a-9d27-6f4cc7beb4a8"
        alt="Bina Dent Logo"
        style="text-align:center;height:300px;aspect-ratio:150/220;" />
  
  </div>
    <div class="flex-column" style="margin-bottom: 40px;">
      <div class="order-id-block">Case number:
      <h3 class="underline">
      ${orderId}
      </h3>
      </div>
      <div class="flex-column space-around">
        <h4>Dr : <span class="underline"> ${userName} </span></h4>
        <h4>
          Pt :
          <span class="underline"> ${patientName} </span>
        </h4>
      </div>
    </div>
    <ol  style="padding: 40px 20px">
    ${Object.entries(orderDetails).map(([key, value]) => {
      if (key === 'File attachment') {
        return `<li>file attached - <a href="${value}">${value}</a></li>`;
      }

      return '<li>' + key + '-' + value + '</li>';
    })}
    </ol>
  </body>
</html>
`;
  };
}
